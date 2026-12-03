import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import firebaseConfig from '../firebase-applet-config.json' with { type: 'json' };
import { db, getPublishedSnapshot, nowIso, publishDraftSnapshot, writeAuditLog } from './db.ts';

export type DeployTarget = 'production' | 'preview-build';
export type DeployStatus = 'running' | 'succeeded' | 'failed';

export interface DeployRunRecord {
  id: number;
  run_uid: string;
  target: DeployTarget;
  summary: string;
  published_version: number;
  status: DeployStatus;
  publish_before_build: boolean;
  typecheck_enabled: boolean;
  duration_ms: number;
  bundle_count: number;
  bundle_bytes: number;
  log_output: string;
  error_message: string;
  actor_email: string;
  started_at: string;
  finished_at: string | null;
}

export interface DeployManifestInfo {
  versionNum: number;
  target: DeployTarget;
  summary: string;
  builtAt: string;
  builtBy: string;
  bundleCount: number;
  bundleBytes: number;
  firebaseProjectId: string;
  firestoreDatabaseId: string;
  runUid: string;
}

export interface DeployBundleInfo {
  ready: boolean;
  hasIndexHtml: boolean;
  hasAdminHtml: boolean;
  fileCount: number;
  totalBytes: number;
  lastBuiltAt: string | null;
  manifest: DeployManifestInfo | null;
}

export interface TriggerDeployOptions {
  actorEmail: string;
  ip: string;
  target: DeployTarget;
  summary: string;
  publishBeforeBuild: boolean;
  runTypeCheck: boolean;
}

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const MANIFEST_PATH = path.resolve(DIST_DIR, 'deploy-manifest.json');
const MAX_LOG_CHARS = 32000;
const STALE_BUILD_MS = 10 * 60 * 1000;

let activeRunUid: string | null = null;

function mapRunRow(row: Record<string, unknown>): DeployRunRecord {
  return {
    id: Number(row.id),
    run_uid: String(row.run_uid || ''),
    target: row.target === 'preview-build' ? 'preview-build' : 'production',
    summary: String(row.summary || ''),
    published_version: Number(row.published_version || 1),
    status: row.status === 'succeeded' || row.status === 'failed' ? row.status : 'running',
    publish_before_build: Boolean(row.publish_before_build),
    typecheck_enabled: Boolean(row.typecheck_enabled),
    duration_ms: Number(row.duration_ms || 0),
    bundle_count: Number(row.bundle_count || 0),
    bundle_bytes: Number(row.bundle_bytes || 0),
    log_output: String(row.log_output || ''),
    error_message: String(row.error_message || ''),
    actor_email: String(row.actor_email || 'system'),
    started_at: String(row.started_at || ''),
    finished_at: row.finished_at ? String(row.finished_at) : null
  };
}

function recoverStaleRunningBuilds(): void {
  const runningRows = db
    .prepare("SELECT id, run_uid, started_at, log_output FROM deploy_runs WHERE status = 'running'")
    .all() as Array<{ id: number; run_uid: string; started_at: string; log_output: string }>;

  const nowMs = Date.now();
  for (const row of runningRows) {
    if (activeRunUid === row.run_uid) continue;
    const startedMs = new Date(row.started_at).getTime();
    const isStale = !Number.isFinite(startedMs) || nowMs - startedMs > STALE_BUILD_MS || activeRunUid === null;
    if (isStale) {
      const msg = 'Build interrupted because the server restarted before completion.';
      const nextLog = `${row.log_output || ''}\n[error] ${msg}\n`.slice(-MAX_LOG_CHARS);
      db.prepare(
        `UPDATE deploy_runs
         SET status = 'failed', error_message = ?, log_output = ?, finished_at = ?
         WHERE id = ?`
      ).run(msg, nextLog, nowIso(), row.id);
    }
  }
}

function walkDistStats(dir: string): { fileCount: number; totalBytes: number; latestMtimeMs: number } {
  if (!fs.existsSync(dir)) {
    return { fileCount: 0, totalBytes: 0, latestMtimeMs: 0 };
  }
  let fileCount = 0;
  let totalBytes = 0;
  let latestMtimeMs = 0;

  const stack = [dir];
  while (stack.length > 0) {
    const current = stack.pop()!;
    const entries = fs.readdirSync(current, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        stack.push(fullPath);
      } else if (entry.isFile()) {
        const stat = fs.statSync(fullPath);
        fileCount += 1;
        totalBytes += stat.size;
        if (stat.mtimeMs > latestMtimeMs) latestMtimeMs = stat.mtimeMs;
      }
    }
  }
  return { fileCount, totalBytes, latestMtimeMs };
}

export function inspectDistBundle(): DeployBundleInfo {
  const hasIndexHtml = fs.existsSync(path.resolve(DIST_DIR, 'index.html'));
  const hasAdminHtml = fs.existsSync(path.resolve(DIST_DIR, 'admin.html'));
  const stats = walkDistStats(DIST_DIR);

  let manifest: DeployManifestInfo | null = null;
  if (fs.existsSync(MANIFEST_PATH)) {
    try {
      manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8')) as DeployManifestInfo;
    } catch {
      manifest = null;
    }
  }

  return {
    ready: hasIndexHtml && hasAdminHtml && stats.fileCount > 0,
    hasIndexHtml,
    hasAdminHtml,
    fileCount: stats.fileCount,
    totalBytes: stats.totalBytes,
    lastBuiltAt: stats.latestMtimeMs > 0 ? new Date(stats.latestMtimeMs).toISOString() : null,
    manifest
  };
}

export function getDeployRunById(id: number): DeployRunRecord | null {
  recoverStaleRunningBuilds();
  const row = db.prepare('SELECT * FROM deploy_runs WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  return row ? mapRunRow(row) : null;
}

export function getDeployStatusSnapshot() {
  recoverStaleRunningBuilds();
  const pub = getPublishedSnapshot();
  const bundle = inspectDistBundle();
  const rows = db
    .prepare('SELECT * FROM deploy_runs ORDER BY id DESC LIMIT 20')
    .all() as Array<Record<string, unknown>>;
  const runs = rows.map(mapRunRow);
  const activeRun = runs.find((r) => r.status === 'running') || null;

  return {
    bundle,
    publishedVersion: pub.versionNum,
    publishedAt: pub.publishedAt,
    firebaseProjectId: firebaseConfig.projectId,
    firestoreDatabaseId: firebaseConfig.firestoreDatabaseId,
    activeRun,
    runs
  };
}

function appendRunLog(runId: number, chunk: string): void {
  const row = db.prepare('SELECT log_output FROM deploy_runs WHERE id = ?').get(runId) as
    | { log_output: string }
    | undefined;
  const combined = `${row?.log_output || ''}${chunk}`;
  const trimmed = combined.length > MAX_LOG_CHARS ? combined.slice(combined.length - MAX_LOG_CHARS) : combined;
  db.prepare('UPDATE deploy_runs SET log_output = ? WHERE id = ?').run(trimmed, runId);
}

function runFixedNodeScript(scriptRelativePath: string, args: string[], onOutput: (text: string) => void): Promise<number> {
  return new Promise((resolve, reject) => {
    const scriptFullPath = path.resolve(process.cwd(), scriptRelativePath);
    if (!fs.existsSync(scriptFullPath)) {
      reject(new Error(`Missing build runner script: ${scriptRelativePath}`));
      return;
    }

    const child = spawn(process.execPath, [scriptFullPath, ...args], {
      cwd: process.cwd(),
      env: {
        ...process.env,
        FORCE_COLOR: '0',
        NO_COLOR: '1'
      },
      stdio: ['ignore', 'pipe', 'pipe']
    });

    child.stdout.on('data', (buf: Buffer) => {
      onOutput(buf.toString('utf8'));
    });

    child.stderr.on('data', (buf: Buffer) => {
      onOutput(buf.toString('utf8'));
    });

    child.on('error', (err) => reject(err));
    child.on('close', (code) => resolve(code ?? 1));
  });
}

export class DeployConflictError extends Error {
  statusCode = 409;
}

export function triggerManualDeploy(options: TriggerDeployOptions): DeployRunRecord {
  recoverStaleRunningBuilds();
  const existingRunning = db
    .prepare("SELECT id FROM deploy_runs WHERE status = 'running' LIMIT 1")
    .get() as { id: number } | undefined;

  if (existingRunning || activeRunUid) {
    throw new DeployConflictError('A deployment build is already in progress. Please wait for it to finish.');
  }

  const startedAt = nowIso();
  const startedMs = Date.now();
  const runUid = `run-${startedMs}-${Math.random().toString(36).slice(2, 7)}`;

  let publishedVersion = getPublishedSnapshot().versionNum;
  const initialLines: string[] = [
    `[${startedAt}] Starting ${options.target} deployment (${runUid})`,
    `[actor] ${options.actorEmail}`
  ];

  if (options.publishBeforeBuild) {
    const pubRes = publishDraftSnapshot(
      options.actorEmail,
      options.summary || 'Published prior to manual CMS deploy build'
    );
    publishedVersion = pubRes.versionNum;
    writeAuditLog(
      options.actorEmail,
      'SITE_PUBLISHED',
      'revision',
      String(pubRes.versionNum),
      { summary: options.summary, via: 'deploy_trigger' },
      options.ip
    );
    initialLines.push(`[cms] Published live CMS snapshot v${publishedVersion}`);
  } else {
    initialLines.push(`[cms] Keeping active published snapshot v${publishedVersion}`);
  }

  const initialLog = `${initialLines.join('\n')}\n`;

  const ins = db
    .prepare(
      `INSERT INTO deploy_runs (
        run_uid, target, summary, published_version, status,
        publish_before_build, typecheck_enabled, duration_ms,
        bundle_count, bundle_bytes, log_output, error_message,
        actor_email, started_at
      ) VALUES (?, ?, ?, ?, 'running', ?, ?, 0, 0, 0, ?, '', ?, ?)`
    )
    .run(
      runUid,
      options.target,
      options.summary,
      publishedVersion,
      options.publishBeforeBuild ? 1 : 0,
      options.runTypeCheck ? 1 : 0,
      initialLog,
      options.actorEmail,
      startedAt
    );

  const runDbId = Number(ins.lastInsertRowid);
  activeRunUid = runUid;
  writeAuditLog(
    options.actorEmail,
    'PRODUCTION_DEPLOY_STARTED',
    'deploy',
    runUid,
    { target: options.target, publishedVersion, summary: options.summary },
    options.ip
  );

  void (async () => {
    let buffer = '';
    let flushTimer: ReturnType<typeof setTimeout> | null = null;

    const flush = () => {
      if (flushTimer) {
        clearTimeout(flushTimer);
        flushTimer = null;
      }
      if (!buffer) return;
      const chunk = buffer;
      buffer = '';
      appendRunLog(runDbId, chunk);
    };

    const logChunk = (text: string) => {
      buffer += text;
      if (buffer.length >= 512) {
        flush();
      } else if (!flushTimer) {
        flushTimer = setTimeout(flush, 180);
      }
    };

    try {
      if (options.runTypeCheck) {
        logChunk(`\n[step 1/2] Running TypeScript verification (tsc --noEmit)...\n`);
        const tscExit = await runFixedNodeScript('node_modules/typescript/bin/tsc', ['--noEmit'], logChunk);
        if (tscExit !== 0) {
          throw new Error(`TypeScript check failed with exit code ${tscExit}.`);
        }
        logChunk(`[ok] TypeScript check passed cleanly.\n`);
      }

      logChunk(`\n[step ${options.runTypeCheck ? '2/2' : '1/1'}] Building Vite production bundle (dist/)...\n`);
      const viteExit = await runFixedNodeScript('node_modules/vite/bin/vite.js', ['build'], logChunk);
      if (viteExit !== 0) {
        throw new Error(`Vite production build failed with exit code ${viteExit}.`);
      }

      const bundle = inspectDistBundle();
      if (!bundle.hasIndexHtml || !bundle.hasAdminHtml) {
        throw new Error('Build completed without required dist/index.html or dist/admin.html outputs.');
      }

      const finishedAt = nowIso();
      const durationMs = Math.max(1, Date.now() - startedMs);
      const manifest: DeployManifestInfo = {
        versionNum: publishedVersion,
        target: options.target,
        summary: options.summary || `Manual deploy v${publishedVersion}`,
        builtAt: finishedAt,
        builtBy: options.actorEmail,
        bundleCount: bundle.fileCount + 1,
        bundleBytes: bundle.totalBytes,
        firebaseProjectId: firebaseConfig.projectId,
        firestoreDatabaseId: firebaseConfig.firestoreDatabaseId,
        runUid
      };
      fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2), 'utf8');

      const finalBundle = inspectDistBundle();
      logChunk(
        `\n[success] Production bundle verified: ${finalBundle.fileCount} files (${(finalBundle.totalBytes / 1024).toFixed(1)} KB) in ${(durationMs / 1000).toFixed(2)}s.\n`
      );
      flush();

      db.prepare(
        `UPDATE deploy_runs
         SET status = 'succeeded', duration_ms = ?, bundle_count = ?, bundle_bytes = ?, finished_at = ?
         WHERE id = ?`
      ).run(durationMs, finalBundle.fileCount, finalBundle.totalBytes, finishedAt, runDbId);

      writeAuditLog(
        options.actorEmail,
        'PRODUCTION_DEPLOYED',
        'deploy',
        runUid,
        {
          target: options.target,
          publishedVersion,
          durationMs,
          bundleCount: finalBundle.fileCount,
          bundleBytes: finalBundle.totalBytes
        },
        options.ip
      );
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      const finishedAt = nowIso();
      const durationMs = Math.max(1, Date.now() - startedMs);
      logChunk(`\n[failed] ${errorMessage}\n`);
      flush();

      db.prepare(
        `UPDATE deploy_runs
         SET status = 'failed', duration_ms = ?, error_message = ?, finished_at = ?
         WHERE id = ?`
      ).run(durationMs, errorMessage.slice(0, 500), finishedAt, runDbId);

      writeAuditLog(
        options.actorEmail,
        'PRODUCTION_BUILD_FAILED',
        'deploy',
        runUid,
        { target: options.target, publishedVersion, errorMessage: errorMessage.slice(0, 240) },
        options.ip
      );
    } finally {
      activeRunUid = null;
    }
  })();

  return getDeployRunById(runDbId)!;
}
