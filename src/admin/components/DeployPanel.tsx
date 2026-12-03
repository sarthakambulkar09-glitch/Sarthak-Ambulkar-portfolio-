import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Cloud,
  Copy,
  Database,
  ExternalLink,
  FileCode2,
  Loader2,
  PackageCheck,
  RefreshCw,
  Rocket,
  ShieldCheck,
  Terminal,
  XCircle
} from 'lucide-react';
import {
  auth,
  FIREBASE_PROJECT_ID,
  FIRESTORE_DATABASE_ID,
  googleAuthProvider,
  syncDeployAndSnapshotToFirestore
} from '../../lib/firebase';
import { apiRequest, ApiError, formatBytes, formatDateTime } from '../api';
import type {
  AdminOverviewData,
  AdminStateData,
  DeployRunItem,
  DeployStatusResponse
} from '../types';

interface DeployPanelProps {
  overview: AdminOverviewData | null;
  state: AdminStateData;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export const DeployPanel: React.FC<DeployPanelProps> = ({
  overview,
  state,
  onRefresh,
  onNotify
}) => {
  const [statusData, setStatusData] = useState<DeployStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [target, setTarget] = useState<'production' | 'preview-build'>('production');
  const [summary, setSummary] = useState('');
  const [publishBeforeBuild, setPublishBeforeBuild] = useState(true);
  const [runTypeCheck, setRunTypeCheck] = useState(true);
  const [triggering, setTriggering] = useState(false);

  const [selectedRunId, setSelectedRunId] = useState<number | null>(null);
  const [selectedRunDetail, setSelectedRunDetail] = useState<DeployRunItem | null>(null);

  const [firebaseUser, setFirebaseUser] = useState<User | null>(() => auth.currentUser);
  const [autoCloudSync, setAutoCloudSync] = useState(true);
  const [cloudBusy, setCloudBusy] = useState(false);
  const [cloudError, setCloudError] = useState('');
  const [lastSyncedRunUid, setLastSyncedRunUid] = useState('');

  const logViewerRef = useRef<HTMLPreElement | null>(null);
  const syncedRunSetRef = useRef<Set<string>>(new Set());

  const loadDeployStatus = useCallback(async () => {
    try {
      const data = await apiRequest<DeployStatusResponse>('/api/admin/deploy/status');
      setStatusData(data);
      setErrorMsg('');
      setSelectedRunId((prev) => {
        if (data.activeRun) return data.activeRun.id;
        if (prev && data.runs.some((r) => r.id === prev)) return prev;
        return data.runs[0]?.id ?? null;
      });
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : 'Unable to load deployment status.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDeployStatus();
  }, [loadDeployStatus]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setFirebaseUser(u);
    });
    return () => unsub();
  }, []);

  const activeRunId = statusData?.activeRun?.id ?? null;

  useEffect(() => {
    if (!selectedRunId) {
      setSelectedRunDetail(null);
      return;
    }
    const localMatch = statusData?.runs.find((r) => r.id === selectedRunId) || null;
    if (localMatch) {
      setSelectedRunDetail(localMatch);
    }
  }, [selectedRunId, statusData]);

  const syncRunToCloud = useCallback(
    async (run: DeployRunItem, fbUser: User) => {
      setCloudBusy(true);
      setCloudError('');
      try {
        await syncDeployAndSnapshotToFirestore({
          user: fbUser,
          runId: run.run_uid,
          target: run.target,
          summary: run.summary || `Manual deploy v${run.published_version}`,
          publishedVersion: run.published_version,
          status: run.status,
          durationMs: run.duration_ms,
          bundleCount: run.bundle_count,
          bundleBytes: run.bundle_bytes,
          headline: state.settings.profile.headline || 'Building Ideas. Writing Code. Creating Impact.',
          projectCount: state.projects.length,
          skillCount: state.skills.length,
          milestoneCount: state.milestones.length
        });
        setLastSyncedRunUid(run.run_uid);
        syncedRunSetRef.current.add(run.run_uid);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Cloud Firestore sync failed.';
        setCloudError(msg);
      } finally {
        setCloudBusy(false);
      }
    },
    [state.milestones.length, state.projects.length, state.settings.profile.headline, state.skills.length]
  );

  // Poll active build live
  useEffect(() => {
    if (!activeRunId) return;
    let alive = true;
    const timer = window.setInterval(async () => {
      try {
        const res = await apiRequest<{ run: DeployRunItem }>(`/api/admin/deploy/runs/${activeRunId}`);
        if (!alive) return;
        setSelectedRunId(res.run.id);
        setSelectedRunDetail(res.run);

        if (res.run.status !== 'running') {
          window.clearInterval(timer);
          await Promise.all([loadDeployStatus(), onRefresh()]);

          if (res.run.status === 'succeeded') {
            onNotify(`Production build succeeded (v${res.run.published_version}, ${res.run.bundle_count} files).`);
          } else {
            onNotify(`Production build failed: ${res.run.error_message || 'Check build logs.'}`);
          }

          const currentFbUser = auth.currentUser;
          if (currentFbUser && autoCloudSync && !syncedRunSetRef.current.has(res.run.run_uid)) {
            await syncRunToCloud(res.run, currentFbUser);
          }
        }
      } catch {
        // Keep polling transiently if request blips
      }
    }, 1000);

    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, [activeRunId, autoCloudSync, loadDeployStatus, onNotify, onRefresh, syncRunToCloud]);

  // Auto-scroll build log output when inspecting active build
  useEffect(() => {
    if (logViewerRef.current && selectedRunDetail?.status === 'running') {
      logViewerRef.current.scrollTop = logViewerRef.current.scrollHeight;
    }
  }, [selectedRunDetail?.log_output, selectedRunDetail?.status]);

  const handleTriggerDeploy = async (e: React.FormEvent) => {
    e.preventDefault();
    setTriggering(true);
    setErrorMsg('');
    try {
      const res = await apiRequest<{ ok: boolean; run: DeployRunItem }>('/api/admin/deploy/trigger', {
        method: 'POST',
        body: JSON.stringify({
          target,
          summary: summary.trim() || `Manual ${target} build`,
          publishBeforeBuild,
          runTypeCheck
        })
      });
      setSummary('');
      setSelectedRunId(res.run.id);
      setSelectedRunDetail(res.run);
      await loadDeployStatus();
      onNotify(`Started ${target} build pipeline...`);
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : 'Failed to start deployment build.');
    } finally {
      setTriggering(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setCloudBusy(true);
    setCloudError('');
    try {
      const cred = await signInWithPopup(auth, googleAuthProvider);
      setFirebaseUser(cred.user);
      onNotify(`Connected Firebase Google account (${cred.user.email || 'signed in'}).`);
    } catch (err) {
      setCloudError(err instanceof Error ? err.message : 'Firebase Google sign-in cancelled or failed.');
    } finally {
      setCloudBusy(false);
    }
  };

  const handleGoogleSignOut = async () => {
    setCloudBusy(true);
    setCloudError('');
    try {
      await signOut(auth);
      setFirebaseUser(null);
      onNotify('Disconnected Firebase Cloud Sync session.');
    } catch (err) {
      setCloudError(err instanceof Error ? err.message : 'Sign-out failed.');
    } finally {
      setCloudBusy(false);
    }
  };

  const handleManualCloudSync = async () => {
    if (!firebaseUser) {
      await handleGoogleSignIn();
      return;
    }
    const targetRun = selectedRunDetail || statusData?.runs[0];
    if (!targetRun) {
      setCloudError('Trigger at least one production build before syncing deployment telemetry to Firestore.');
      return;
    }
    await syncRunToCloud(targetRun, firebaseUser);
    onNotify(`Synced run ${targetRun.run_uid} & live snapshot v${targetRun.published_version} to Firestore.`);
  };

  const handleCopyLogs = async () => {
    const text = selectedRunDetail?.log_output || '';
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      onNotify('Copied build log output to clipboard.');
    } catch {
      onNotify('Clipboard access denied by browser.');
    }
  };

  const activeBuildRunning = Boolean(statusData?.activeRun);
  const bundle = statusData?.bundle;
  const manifest = bundle?.manifest;

  const lastDurationLabel = useMemo(() => {
    const latestDone = statusData?.runs.find((r) => r.status !== 'running');
    if (!latestDone) return '—';
    return `${(latestDone.duration_ms / 1000).toFixed(2)}s`;
  }, [statusData?.runs]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl uppercase tracking-wide text-[#F5F7FA]">
            Build &amp; Production Deploy
          </h2>
          <p className="text-sm text-[#9AA2AE]">
            Manually publish CMS changes, run TypeScript verification, compile the Vite production bundle, and sync deployment snapshots to Firebase Firestore.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <a href="/" target="_blank" rel="noopener noreferrer" className="cms-btn cms-btn-secondary">
            <ExternalLink className="w-4 h-4" />
            Open Live Site
          </a>
          <button
            type="button"
            onClick={() => void loadDeployStatus()}
            disabled={loading}
            className="cms-btn cms-btn-secondary"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh Status
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-lg border border-[#DC263B]/50 bg-[#DC263B]/10 px-4 py-3 text-xs text-[#FFB3BB] flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 text-[#DC263B]" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Telemetry Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="cms-card p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#9AA2AE]">Live CMS Snapshot</p>
            <Database className="w-4 h-4 text-[#DC263B]" />
          </div>
          <p className="mt-1.5 text-2xl font-display font-bold text-[#F5F7FA] tabular-nums">
            v{statusData?.publishedVersion ?? overview?.publishedVersion ?? 1}
          </p>
          <p className="text-[11px] text-[#9AA2AE] mt-1">
            Published {formatDateTime(statusData?.publishedAt || overview?.publishedAt)}
          </p>
        </div>

        <div className="cms-card p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#9AA2AE]">Production Bundle (dist/)</p>
            <PackageCheck className={`w-4 h-4 ${bundle?.ready ? 'text-emerald-400' : 'text-amber-400'}`} />
          </div>
          <p className={`mt-1.5 text-2xl font-display font-bold ${bundle?.ready ? 'text-emerald-400' : 'text-amber-400'}`}>
            {bundle?.ready ? 'READY' : 'NOT BUILT'}
          </p>
          <p className="text-[11px] text-[#9AA2AE] mt-1">
            {bundle?.fileCount ? `${bundle.fileCount} assets · ${formatBytes(bundle.totalBytes)}` : 'Trigger a build to compile assets'}
          </p>
        </div>

        <div className="cms-card p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#9AA2AE]">Last Build Metrics</p>
            <Clock className="w-4 h-4 text-[#9AA2AE]" />
          </div>
          <p className="mt-1.5 text-2xl font-display font-bold text-[#F5F7FA] tabular-nums">
            {lastDurationLabel}
          </p>
          <p className="text-[11px] text-[#9AA2AE] mt-1">
            {bundle?.lastBuiltAt ? `Compiled ${formatDateTime(bundle.lastBuiltAt)}` : 'No compiled artifact timestamp yet'}
          </p>
        </div>

        <div className="cms-card p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-[#9AA2AE]">Firebase Cloud Target</p>
            <Cloud className={`w-4 h-4 ${firebaseUser ? 'text-emerald-400' : 'text-[#9AA2AE]'}`} />
          </div>
          <p className="mt-1.5 text-lg font-mono-code font-bold text-[#F5F7FA] truncate">
            {statusData?.firebaseProjectId || FIREBASE_PROJECT_ID}
          </p>
          <p className="text-[11px] text-[#9AA2AE] mt-1 truncate">
            {firebaseUser ? `Signed in: ${firebaseUser.email}` : 'Optional Firestore audit sync'}
          </p>
        </div>
      </div>

      {/* Trigger Build + Firebase Cloud Sync */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <form onSubmit={handleTriggerDeploy} className="cms-card p-5 space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2.5">
              <Rocket className="w-5 h-5 text-[#DC263B]" />
              <div>
                <h3 className="font-display text-base uppercase tracking-wide text-[#F5F7FA]">
                  Manual Production Deployment Trigger
                </h3>
                <p className="text-xs text-[#9AA2AE]">
                  Compiles the 10-page portfolio (`index.html`) and Admin CMS (`admin.html`) into `dist/` and stamps a live release manifest.
                </p>
              </div>
            </div>
            {activeBuildRunning && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Building...
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#CBD2DC] mb-1.5">Deployment Target</label>
              <select
                className="cms-select"
                value={target}
                disabled={activeBuildRunning || triggering}
                onChange={(e) => setTarget(e.target.value === 'preview-build' ? 'preview-build' : 'production')}
              >
                <option value="production">Production Server Bundle (dist/)</option>
                <option value="preview-build">Staging Verification Build</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#CBD2DC] mb-1.5">Release Note / Summary</label>
              <input
                className="cms-input"
                placeholder="e.g. Updated featured projects and 3D hero bio"
                value={summary}
                maxLength={280}
                disabled={activeBuildRunning || triggering}
                onChange={(e) => setSummary(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <label className="cms-subcard p-3 flex items-start gap-2.5 cursor-pointer text-xs">
              <input
                type="checkbox"
                checked={publishBeforeBuild}
                disabled={activeBuildRunning || triggering}
                onChange={(e) => setPublishBeforeBuild(e.target.checked)}
                className="mt-0.5 accent-[#DC263B]"
              />
              <div>
                <p className="font-semibold text-[#F5F7FA]">Publish Pending CMS Drafts First</p>
                <p className="text-[11px] text-[#9AA2AE] mt-0.5">
                  Creates a new live revision snapshot before building the static assets.
                </p>
              </div>
            </label>

            <label className="cms-subcard p-3 flex items-start gap-2.5 cursor-pointer text-xs">
              <input
                type="checkbox"
                checked={runTypeCheck}
                disabled={activeBuildRunning || triggering}
                onChange={(e) => setRunTypeCheck(e.target.checked)}
                className="mt-0.5 accent-[#DC263B]"
              />
              <div>
                <p className="font-semibold text-[#F5F7FA]">Run TypeScript Verification (`tsc --noEmit`)</p>
                <p className="text-[11px] text-[#9AA2AE] mt-0.5">
                  Aborts deployment cleanly if any TypeScript compile errors are detected.
                </p>
              </div>
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
            <p className="text-[11px] text-[#9AA2AE] flex items-center gap-1.5">
              <FileCode2 className="w-3.5 h-3.5 text-[#DC263B]" />
              Outputs: <code className="text-[#CBD2DC]">dist/index.html</code>, <code className="text-[#CBD2DC]">dist/admin.html</code>, <code className="text-[#CBD2DC]">dist/deploy-manifest.json</code>
            </p>
            <button
              type="submit"
              disabled={activeBuildRunning || triggering}
              className="cms-btn cms-btn-primary px-5 py-2.5"
            >
              {activeBuildRunning || triggering ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Building Production Bundle...
                </>
              ) : (
                <>
                  <Rocket className="w-4 h-4" />
                  Trigger Production Deploy
                </>
              )}
            </button>
          </div>
        </form>

        {/* Firebase Firestore Cloud Sync Card */}
        <div className="cms-card p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#DC263B]" />
                <h3 className="font-display text-base uppercase tracking-wide text-[#F5F7FA]">
                  Firebase Cloud Sync
                </h3>
              </div>
              <span className={`text-[11px] font-semibold ${firebaseUser ? 'text-emerald-400' : 'text-[#9AA2AE]'}`}>
                {firebaseUser ? 'Connected' : 'Disconnected'}
              </span>
            </div>

            <div className="cms-subcard p-3 space-y-1.5 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-[#9AA2AE]">Project</span>
                <span className="font-mono-code text-[#F5F7FA]">{FIREBASE_PROJECT_ID}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#9AA2AE]">Firestore DB</span>
                <span className="font-mono-code text-[#CBD2DC] truncate max-w-[160px]" title={FIRESTORE_DATABASE_ID}>
                  {FIRESTORE_DATABASE_ID}
                </span>
              </div>
              {manifest && (
                <div className="flex justify-between gap-2">
                  <span className="text-[#9AA2AE]">Active Manifest</span>
                  <span className="font-mono-code text-[#F5F7FA]">v{manifest.versionNum}</span>
                </div>
              )}
              {lastSyncedRunUid && (
                <div className="flex justify-between gap-2">
                  <span className="text-[#9AA2AE]">Last Synced Run</span>
                  <span className="font-mono-code text-emerald-400 truncate max-w-[150px]">{lastSyncedRunUid}</span>
                </div>
              )}
            </div>

            {cloudError && (
              <div className="rounded border border-[#DC263B]/50 bg-[#DC263B]/10 p-2.5 text-[11px] text-[#FFB3BB] break-words">
                {cloudError}
              </div>
            )}

            <label className="flex items-center gap-2 text-xs text-[#CBD2DC] cursor-pointer">
              <input
                type="checkbox"
                checked={autoCloudSync}
                onChange={(e) => setAutoCloudSync(e.target.checked)}
                className="accent-[#DC263B]"
              />
              Auto-sync completed deploys to Firestore
            </label>
          </div>

          <div className="space-y-2 pt-2">
            {!firebaseUser ? (
              <button
                type="button"
                onClick={() => void handleGoogleSignIn()}
                disabled={cloudBusy}
                className="w-full cms-btn cms-btn-primary"
              >
                <Cloud className="w-4 h-4" />
                {cloudBusy ? 'Connecting...' : 'Sign In with Google (Firebase)'}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => void handleManualCloudSync()}
                  disabled={cloudBusy}
                  className="w-full cms-btn cms-btn-primary"
                >
                  <Cloud className="w-4 h-4" />
                  {cloudBusy ? 'Syncing Firestore...' : 'Sync Snapshot & Run to Firestore'}
                </button>
                <button
                  type="button"
                  onClick={() => void handleGoogleSignOut()}
                  disabled={cloudBusy}
                  className="w-full cms-btn cms-btn-secondary"
                >
                  Disconnect Google Session
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Build Logs + History */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Live Build Output Console */}
        <div className="cms-card p-5 space-y-3 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-[#DC263B]" />
              <h3 className="font-display text-base uppercase tracking-wide text-[#F5F7FA]">
                Build Output Console
              </h3>
              {selectedRunDetail && (
                <span className="font-mono-code text-[11px] text-[#9AA2AE]">
                  ({selectedRunDetail.run_uid})
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {selectedRunDetail && (
                <span
                  className={`inline-flex items-center gap-1 text-xs font-semibold ${
                    selectedRunDetail.status === 'succeeded'
                      ? 'text-emerald-400'
                      : selectedRunDetail.status === 'failed'
                        ? 'text-[#DC263B]'
                        : 'text-amber-300'
                  }`}
                >
                  {selectedRunDetail.status === 'succeeded' && <CheckCircle2 className="w-3.5 h-3.5" />}
                  {selectedRunDetail.status === 'failed' && <XCircle className="w-3.5 h-3.5" />}
                  {selectedRunDetail.status === 'running' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {selectedRunDetail.status.toUpperCase()}
                </span>
              )}
              <button
                type="button"
                onClick={() => void handleCopyLogs()}
                disabled={!selectedRunDetail?.log_output}
                className="cms-btn cms-btn-secondary py-1 px-2.5 text-[11px]"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy
              </button>
            </div>
          </div>

          <pre
            ref={logViewerRef}
            className="bg-[#08090C] border border-white/10 rounded-lg p-4 text-[11px] font-mono-code text-[#CBD2DC] h-[340px] overflow-auto whitespace-pre-wrap leading-relaxed"
          >
            {selectedRunDetail?.log_output ||
              'No deployment run selected yet.\nClick "Trigger Production Deploy" above to compile a verified production bundle and inspect real-time logs here.'}
          </pre>
        </div>

        {/* Deployment History */}
        <div className="cms-card p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="font-display text-base uppercase tracking-wide text-[#F5F7FA]">
              Deployment History
            </h3>
            <span className="text-[11px] text-[#9AA2AE]">{statusData?.runs.length ?? 0} runs</span>
          </div>

          <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
            {(statusData?.runs || []).map((run) => {
              const selected = selectedRunDetail?.id === run.id;
              return (
                <button
                  key={run.id}
                  type="button"
                  onClick={() => setSelectedRunId(run.id)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors ${
                    selected
                      ? 'bg-[#DC263B]/12 border-[#DC263B]/60'
                      : 'bg-[#08090C]/70 border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-code text-xs font-bold text-[#F5F7FA]">
                      v{run.published_version} · {run.target}
                    </span>
                    <span
                      className={`text-[11px] font-semibold ${
                        run.status === 'succeeded'
                          ? 'text-emerald-400'
                          : run.status === 'failed'
                            ? 'text-[#DC263B]'
                            : 'text-amber-300'
                      }`}
                    >
                      {run.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#CBD2DC] truncate mt-1">
                    {run.summary || 'Manual CMS build'}
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-[#9AA2AE] mt-1.5 tabular-nums">
                    <span>{formatDateTime(run.started_at)}</span>
                    <span>
                      {run.duration_ms > 0 ? `${(run.duration_ms / 1000).toFixed(1)}s` : 'running'}
                    </span>
                  </div>
                </button>
              );
            })}
            {(!statusData?.runs || statusData.runs.length === 0) && (
              <p className="text-xs text-[#9AA2AE] py-12 text-center">
                No manual builds triggered yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
