import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import {
  UPLOADS_DIR,
  assembleDraftState,
  db,
  getMediaUsageMap,
  getPublishedSnapshot,
  nowIso,
  publishDraftSnapshot,
  restoreSnapshotToDraft,
  setSetting,
  writeAuditLog
} from './db.ts';
import {
  DeployConflictError,
  getDeployRunById,
  getDeployStatusSnapshot,
  triggerManualDeploy
} from './deploy.ts';
import {
  buildOtpAuthUri,
  extractImageDimensions,
  generateTotpSecret,
  hashPassword,
  isValidEmail,
  randomRecoveryKey,
  randomToken,
  sanitizeFolder,
  sanitizeHexColor,
  sanitizeSlug,
  sanitizeString,
  sanitizeStringArray,
  sanitizeUrl,
  sha256Hex,
  signHmacToken,
  validateUploadedFile,
  verifyHmacToken,
  verifyPassword,
  verifyTotpCode
} from './security.ts';

interface AdminUserRow {
  id: number;
  email: string;
  name: string;
  role: string;
  password_hash: string;
  totp_secret: string;
  totp_enabled: number;
  recovery_key_hash: string;
  last_login_at: string | null;
}

interface AuthedRequest extends Request {
  adminUser?: AdminUserRow;
  sessionId?: number;
}

const SESSION_COOKIE = 'sa_admin_session';

function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie;
  const out: Record<string, string> = {};
  if (!header) return out;
  header.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx === -1) return;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  });
  return out;
}

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim().slice(0, 64);
  }
  return (req.socket?.remoteAddress || '').slice(0, 64);
}

function isHttpsRequest(req: Request): boolean {
  const fwdProto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
  return Boolean(req.secure || fwdProto.includes('https'));
}

function setSessionCookie(req: Request, res: Response, token: string, ttlHours: number): void {
  const maxAge = Math.max(1, ttlHours) * 3600;
  const https = isHttpsRequest(req);
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${maxAge}`,
    https ? 'SameSite=None' : 'SameSite=Lax'
  ];
  if (https) {
    parts.push('Secure', 'Partitioned');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(req: Request, res: Response): void {
  const https = isHttpsRequest(req);
  const parts = [
    `${SESSION_COOKIE}=`,
    'Path=/',
    'HttpOnly',
    'Max-Age=0',
    https ? 'SameSite=None' : 'SameSite=Lax'
  ];
  if (https) {
    parts.push('Secure', 'Partitioned');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function getSessionTtlHours(): number {
  const row = db.prepare("SELECT value_json FROM site_settings WHERE key = 'admin_access'").get() as
    | { value_json: string }
    | undefined;
  if (row) {
    try {
      const parsed = JSON.parse(row.value_json) as { sessionTimeoutHours?: number };
      const hrs = Number(parsed.sessionTimeoutHours);
      if (Number.isFinite(hrs) && hrs >= 1 && hrs <= 168) return hrs;
    } catch {
      // default below
    }
  }
  return 24;
}

function createSessionForUser(req: Request, res: Response, userId: number, rememberMe = false): string {
  const baseHours = getSessionTtlHours();
  const ttlHours = rememberMe ? Math.max(baseHours, 24 * 7) : baseHours;
  const token = randomToken(32);
  const tokenHash = sha256Hex(token);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + ttlHours * 3600 * 1000).toISOString();

  db.prepare(
    `INSERT INTO admin_sessions (user_id, token_hash, expires_at, ip, user_agent, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(userId, tokenHash, expiresAt, getClientIp(req), sanitizeString(req.headers['user-agent'], 300), now.toISOString());

  db.prepare('UPDATE admin_users SET last_login_at = ?, updated_at = ? WHERE id = ?').run(
    now.toISOString(),
    now.toISOString(),
    userId
  );

  // Clean expired sessions opportunistically
  db.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').run(now.toISOString());

  setSessionCookie(req, res, token, ttlHours);
  return token;
}

function extractSessionToken(req: Request): string {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }
  const cookies = parseCookies(req);
  return cookies[SESSION_COOKIE] || '';
}

function getAuthenticatedUser(req: Request): { user: AdminUserRow; sessionId: number } | null {
  const token = extractSessionToken(req);
  if (!token) return null;
  const tokenHash = sha256Hex(token);
  const now = nowIso();
  const row = db
    .prepare(
      `SELECT s.id AS session_id, u.*
       FROM admin_sessions s
       JOIN admin_users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > ?`
    )
    .get(tokenHash, now) as (AdminUserRow & { session_id: number }) | undefined;

  if (!row) return null;
  const { session_id, ...user } = row;
  return { user, sessionId: session_id };
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  const auth = getAuthenticatedUser(req);
  if (!auth) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }
  req.adminUser = auth.user;
  req.sessionId = auth.sessionId;
  next();
}

function requireRole(roles: string[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction): void => {
    if (!req.adminUser || !roles.includes(req.adminUser.role)) {
      res.status(403).json({ error: 'Insufficient permissions for this operation.' });
      return;
    }
    next();
  };
}

function sanitizeUserPublic(u: AdminUserRow) {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role,
    totpEnabled: Boolean(u.totp_enabled),
    lastLoginAt: u.last_login_at
  };
}

export function createApiRouter(): express.Router {
  const router = express.Router();

  /* =========================================================================
     1. AUTHENTICATION & SECURITY ROUTES
     ========================================================================= */
  router.get('/auth/status', (req: Request, res: Response) => {
    const count = (db.prepare('SELECT COUNT(*) AS c FROM admin_users').get() as { c: number }).c;
    const auth = getAuthenticatedUser(req);
    const accessRow = db.prepare("SELECT value_json FROM site_settings WHERE key = 'admin_access'").get() as
      | { value_json: string }
      | undefined;
    let accessConfig: Record<string, unknown> = {
      saHoldDurationMs: 5000,
      keyboardShortcutEnabled: true,
      keyboardShortcut: 'Ctrl+Shift+A',
      directUrlPath: '/admin'
    };
    if (accessRow) {
      try {
        const parsed = JSON.parse(accessRow.value_json) as Record<string, unknown>;
        accessConfig = {
          saHoldDurationMs: Number(parsed.saHoldDurationMs) || 5000,
          keyboardShortcutEnabled: parsed.keyboardShortcutEnabled !== false,
          keyboardShortcut: sanitizeString(parsed.keyboardShortcut, 40) || 'Ctrl+Shift+A',
          directUrlPath: sanitizeString(parsed.directUrlPath, 40) || '/admin'
        };
      } catch {
        // default above
      }
    }

    res.json({
      initialized: count > 0,
      authenticated: Boolean(auth),
      user: auth ? sanitizeUserPublic(auth.user) : null,
      accessConfig
    });
  });

  router.post('/auth/setup', (req: Request, res: Response) => {
    const existing = (db.prepare('SELECT COUNT(*) AS c FROM admin_users').get() as { c: number }).c;
    if (existing > 0) {
      res.status(403).json({ error: 'Admin account already initialized. Please sign in.' });
      return;
    }

    const email = sanitizeString(req.body?.email, 254).toLowerCase();
    const name = sanitizeString(req.body?.name, 120) || 'Sarthak Ambulkar';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }

    const ts = nowIso();
    const recoveryKey = randomRecoveryKey();
    const resIns = db
      .prepare(
        `INSERT INTO admin_users (email, name, role, password_hash, recovery_key_hash, created_at, updated_at)
         VALUES (?, ?, 'super_admin', ?, ?, ?, ?)`
      )
      .run(email, name, hashPassword(password), sha256Hex(recoveryKey), ts, ts);

    const user = db.prepare('SELECT * FROM admin_users WHERE id = ?').get(resIns.lastInsertRowid) as unknown as AdminUserRow;
    const sessionToken = createSessionForUser(req, res, user.id, false);
    writeAuditLog(email, 'ADMIN_INITIALIZED', 'admin_user', String(user.id), { role: 'super_admin' }, getClientIp(req));

    res.json({
      ok: true,
      user: sanitizeUserPublic(user),
      recoveryKey,
      sessionToken
    });
  });

  router.post('/auth/login', (req: Request, res: Response) => {
    const email = sanitizeString(req.body?.email, 254).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const rememberMe = Boolean(req.body?.rememberMe);
    const ip = getClientIp(req);
    const attemptKey = `${ip}|${email || 'unknown'}`;

    const attempt = db.prepare('SELECT * FROM login_attempts WHERE attempt_key = ?').get(attemptKey) as
      | { attempt_key: string; fail_count: number; locked_until: string | null }
      | undefined;

    if (attempt?.locked_until && new Date(attempt.locked_until).getTime() > Date.now()) {
      const waitSec = Math.ceil((new Date(attempt.locked_until).getTime() - Date.now()) / 1000);
      res.status(429).json({
        error: `Too many failed login attempts. Try again in ${waitSec} seconds.`,
        retryAfterSeconds: waitSec
      });
      return;
    }

    if (!isValidEmail(email) || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const user = db.prepare('SELECT * FROM admin_users WHERE email = ?').get(email) as AdminUserRow | undefined;
    const valid = Boolean(user && verifyPassword(password, user.password_hash));

    if (!valid || !user) {
      const nextFails = (attempt?.fail_count || 0) + 1;
      const lockedUntil = nextFails >= 5 ? new Date(Date.now() + 15 * 60 * 1000).toISOString() : null;
      db.prepare(
        `INSERT INTO login_attempts (attempt_key, fail_count, locked_until, updated_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(attempt_key) DO UPDATE SET
           fail_count = excluded.fail_count,
           locked_until = excluded.locked_until,
           updated_at = excluded.updated_at`
      ).run(attemptKey, nextFails, lockedUntil, nowIso());

      writeAuditLog(email || 'unknown', 'LOGIN_FAILED', 'auth', '', { failCount: nextFails }, ip);

      if (lockedUntil) {
        res.status(429).json({
          error: 'Account temporarily locked after 5 failed attempts. Please wait 15 minutes or use Forgot Password recovery.',
          retryAfterSeconds: 900
        });
        return;
      }
      res.status(401).json({
        error: `Invalid email or password (${Math.max(0, 5 - nextFails)} attempts remaining).`
      });
      return;
    }

    db.prepare('DELETE FROM login_attempts WHERE attempt_key = ?').run(attemptKey);

    if (user.totp_enabled === 1 && user.totp_secret) {
      const challengeToken = signHmacToken({ uid: user.id, rememberMe }, 5 * 60 * 1000);
      res.json({
        requires2fa: true,
        challengeToken
      });
      return;
    }

    const sessionToken = createSessionForUser(req, res, user.id, rememberMe);
    writeAuditLog(user.email, 'LOGIN_SUCCESS', 'auth', String(user.id), { rememberMe }, ip);

    res.json({
      ok: true,
      user: sanitizeUserPublic(user),
      sessionToken
    });
  });

  router.post('/auth/verify-2fa', (req: Request, res: Response) => {
    const challengeToken = sanitizeString(req.body?.challengeToken, 2000);
    const code = sanitizeString(req.body?.code, 16);
    const payload = verifyHmacToken<{ uid: number; rememberMe?: boolean }>(challengeToken);
    if (!payload) {
      res.status(401).json({ error: 'Verification challenge expired. Please sign in again.' });
      return;
    }

    const user = db.prepare('SELECT * FROM admin_users WHERE id = ?').get(payload.uid) as AdminUserRow | undefined;
    if (!user || !user.totp_enabled || !verifyTotpCode(user.totp_secret, code)) {
      writeAuditLog(user?.email || 'unknown', 'LOGIN_2FA_FAILED', 'auth', '', {}, getClientIp(req));
      res.status(401).json({ error: 'Invalid 6-digit authenticator code.' });
      return;
    }

    const sessionToken = createSessionForUser(req, res, user.id, Boolean(payload.rememberMe));
    writeAuditLog(user.email, 'LOGIN_2FA_SUCCESS', 'auth', String(user.id), {}, getClientIp(req));
    res.json({ ok: true, user: sanitizeUserPublic(user), sessionToken });
  });

  router.post('/auth/forgot-password', (req: Request, res: Response) => {
    const email = sanitizeString(req.body?.email, 254).toLowerCase();
    const recoveryKey = sanitizeString(req.body?.recoveryKey, 100).toUpperCase();
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!isValidEmail(email) || !recoveryKey || newPassword.length < 8) {
      res.status(400).json({
        error: 'Valid email, saved recovery key, and a new password (min 8 chars) are required.'
      });
      return;
    }

    const user = db.prepare('SELECT * FROM admin_users WHERE email = ?').get(email) as AdminUserRow | undefined;
    const providedHash = sha256Hex(recoveryKey);
    const matches = Boolean(
      user &&
        user.recovery_key_hash &&
        providedHash.length === user.recovery_key_hash.length &&
        crypto.timingSafeEqual(Buffer.from(providedHash), Buffer.from(user.recovery_key_hash))
    );

    if (!matches || !user) {
      writeAuditLog(email, 'PASSWORD_RESET_FAILED', 'auth', '', {}, getClientIp(req));
      res.status(401).json({ error: 'Invalid email or recovery key.' });
      return;
    }

    const nextRecovery = randomRecoveryKey();
    const ts = nowIso();
    db.prepare('UPDATE admin_users SET password_hash = ?, recovery_key_hash = ?, updated_at = ? WHERE id = ?').run(
      hashPassword(newPassword),
      sha256Hex(nextRecovery),
      ts,
      user.id
    );
    db.prepare('DELETE FROM admin_sessions WHERE user_id = ?').run(user.id);
    db.prepare('DELETE FROM login_attempts WHERE attempt_key LIKE ?').run(`%|${email}`);
    writeAuditLog(email, 'PASSWORD_RESET_SUCCESS', 'admin_user', String(user.id), {}, getClientIp(req));

    res.json({
      ok: true,
      message: 'Password updated and all previous sessions invalidated.',
      newRecoveryKey: nextRecovery
    });
  });

  router.post('/auth/logout', (req: Request, res: Response) => {
    const auth = getAuthenticatedUser(req);
    if (auth) {
      db.prepare('DELETE FROM admin_sessions WHERE id = ?').run(auth.sessionId);
      writeAuditLog(auth.user.email, 'LOGOUT', 'auth', String(auth.user.id), {}, getClientIp(req));
    }
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  /* =========================================================================
     2. PUBLIC PORTFOLIO HYDRATION ROUTE (PUBLISHED SNAPSHOT OR AUTHED PREVIEW)
     ========================================================================= */
  router.get('/public/content', (req: Request, res: Response) => {
    const wantsPreview = req.query.preview === '1';
    const authed = wantsPreview ? getAuthenticatedUser(req) : null;
    const isPreview = Boolean(wantsPreview && authed);

    let snapshot: ReturnType<typeof assembleDraftState>;
    let versionNum = 1;
    let publishedAt = nowIso();

    if (isPreview) {
      snapshot = assembleDraftState();
      versionNum = 0;
    } else {
      const pub = getPublishedSnapshot();
      snapshot = pub.snapshot;
      versionNum = pub.versionNum;
      publishedAt = pub.publishedAt;
    }

    const activeLangs = (snapshot.languages || []).filter((l) => l.isActive);
    const defaultLang = (activeLangs.find((l) => l.isDefault)?.code as string) || 'en';
    const requestedLang = sanitizeSlug(req.query.lang, defaultLang);
    const activeLang = activeLangs.some((l) => l.code === requestedLang) ? requestedLang : defaultLang;

    const translationMap: Record<string, string> = {};
    if (activeLang !== 'en' && Array.isArray(snapshot.translations)) {
      for (const tr of snapshot.translations) {
        if (tr.lang_code === activeLang && typeof tr.value === 'string' && tr.value.trim()) {
          translationMap[`${tr.entity_type}:${tr.entity_id}:${tr.field_key}`] = tr.value;
        }
      }
    }

    const projects = (snapshot.projects || []).filter((p) => isPreview || p.status === 'published');
    const skills = (snapshot.skills || []).filter((s) => isPreview || s.status !== 'draft');
    const milestones = (snapshot.milestones || []).filter((m) => isPreview || m.status === 'published');
    const certifications = (snapshot.certifications || []).filter((c) => isPreview || c.status === 'published');
    const experience = (snapshot.experience || []).filter((e) => isPreview || e.status === 'published');
    const achievements = (snapshot.achievements || []).filter((a) => isPreview || a.status === 'published');
    const education = (snapshot.education || []).filter((e) => isPreview || e.status === 'published');
    const pages = snapshot.pages || [];
    const socialLinks = (snapshot.socialLinks || []).filter((s) => s.isVisible);

    res.json({
      isPreview,
      versionNum,
      publishedAt,
      activeLang,
      defaultLang,
      languages: activeLangs,
      translations: translationMap,
      settings: snapshot.settings,
      pages,
      projects,
      skillCategories: snapshot.skillCategories || [],
      skills,
      milestones,
      certifications,
      experience,
      achievements,
      education,
      socialLinks,
      counts: {
        publishedProjects: projects.length,
        totalSkills: skills.length,
        milestones: milestones.length,
        certifications: certifications.length,
        experience: experience.length,
        achievements: achievements.length,
        education: education.length
      }
    });
  });

  /* =========================================================================
     3. PROTECTED ADMIN CMS ROUTES (STRICT SESSION & ROLE VERIFICATION)
     ========================================================================= */
  router.use('/admin', requireAdmin);

  router.get('/admin/overview', (_req: AuthedRequest, res: Response) => {
    const totalProjects = (db.prepare('SELECT COUNT(*) AS c FROM projects').get() as { c: number }).c;
    const publishedProjects = (
      db.prepare("SELECT COUNT(*) AS c FROM projects WHERE status = 'published'").get() as { c: number }
    ).c;
    const draftProjects = totalProjects - publishedProjects;
    const totalSkills = (db.prepare('SELECT COUNT(*) AS c FROM skills').get() as { c: number }).c;
    const totalCertifications = (db.prepare('SELECT COUNT(*) AS c FROM certifications').get() as { c: number }).c;
    const totalMilestones = (db.prepare('SELECT COUNT(*) AS c FROM journey_milestones').get() as { c: number }).c;
    const totalExperience = (db.prepare('SELECT COUNT(*) AS c FROM experience_entries').get() as { c: number }).c;
    const totalAchievements = (db.prepare('SELECT COUNT(*) AS c FROM achievements').get() as { c: number }).c;
    const totalEducation = (db.prepare('SELECT COUNT(*) AS c FROM education_records').get() as { c: number }).c;
    const totalMedia = (db.prepare('SELECT COUNT(*) AS c FROM media_files').get() as { c: number }).c;

    const latestAudit = db.prepare('SELECT created_at FROM audit_logs ORDER BY id DESC LIMIT 1').get() as
      | { created_at: string }
      | undefined;
    const pubMeta = db.prepare('SELECT version_num, published_at, published_by FROM published_state WHERE id = 1').get() as
      | { version_num: number; published_at: string; published_by: string }
      | undefined;

    const recentActivity = db
      .prepare('SELECT id, actor_email, action, entity_type, entity_id, details_json, created_at FROM audit_logs ORDER BY id DESC LIMIT 20')
      .all();

    res.json({
      counts: {
        totalProjects,
        publishedProjects,
        draftProjects,
        totalSkills,
        totalCertifications,
        totalMilestones,
        totalExperience,
        totalAchievements,
        totalEducation,
        totalMedia
      },
      lastContentUpdate: latestAudit?.created_at || pubMeta?.published_at || nowIso(),
      publishedVersion: pubMeta?.version_num || 1,
      publishedAt: pubMeta?.published_at || nowIso(),
      publishedBy: pubMeta?.published_by || 'system',
      recentActivity
    });
  });

  router.get('/admin/state', (_req: AuthedRequest, res: Response) => {
    const state = assembleDraftState();
    const revisions = db
      .prepare('SELECT id, version_num, summary, actor_email, created_at FROM revisions ORDER BY version_num DESC LIMIT 40')
      .all();
    const auditLogs = db
      .prepare('SELECT id, actor_email, action, entity_type, entity_id, details_json, ip, created_at FROM audit_logs ORDER BY id DESC LIMIT 80')
      .all();
    const users = (db.prepare('SELECT id, email, name, role, totp_enabled, created_at, last_login_at FROM admin_users ORDER BY id ASC').all() as Array<Record<string, unknown>>).map(
      (u) => ({
        ...u,
        totpEnabled: Boolean(u.totp_enabled)
      })
    );
    const pubMeta = db.prepare('SELECT version_num, published_at, published_by FROM published_state WHERE id = 1').get();

    res.json({
      ...state,
      mediaUsage: getMediaUsageMap(),
      revisions,
      auditLogs,
      users,
      publishedMeta: pubMeta || null
    });
  });

  /* ----- Settings (profile, contact, typography, appearance, animations, seo, navigation, admin_access) ----- */
  const ALLOWED_SETTINGS = new Set([
    'profile',
    'contact',
    'typography',
    'appearance',
    'animations',
    'seo',
    'navigation',
    'admin_access'
  ]);

  router.put('/admin/settings/:key', (req: AuthedRequest, res: Response) => {
    const key = String(req.params.key || '');
    if (!ALLOWED_SETTINGS.has(key)) {
      res.status(400).json({ error: 'Invalid settings key.' });
      return;
    }
    const payload = req.body;
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      res.status(400).json({ error: 'Invalid settings payload.' });
      return;
    }

    if (key === 'contact' && payload.email && !isValidEmail(String(payload.email))) {
      res.status(400).json({ error: 'Please enter a valid contact email address.' });
      return;
    }

    setSetting(key, payload);
    writeAuditLog(req.adminUser!.email, 'SETTINGS_UPDATED', 'settings', key, {}, getClientIp(req));
    res.json({ ok: true, key, value: payload });
  });

  /* ----- Pages & Sections Manager ----- */
  router.put('/admin/pages/:id', (req: AuthedRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: 'Invalid page ID.' });
      return;
    }
    const b = req.body || {};
    db.prepare(
      `UPDATE pages SET
        title = ?, nav_label = ?, is_visible = ?, hero_title = ?, hero_subtitle = ?,
        description = ?, cta_label = ?, cta_href = ?, hero_image = ?, is_featured = ?,
        status = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      sanitizeString(b.title, 160),
      sanitizeString(b.nav_label, 60),
      b.isVisible ? 1 : 0,
      sanitizeString(b.hero_title, 240),
      sanitizeString(b.hero_subtitle, 240),
      sanitizeString(b.description, 2000),
      sanitizeString(b.cta_label, 80),
      sanitizeUrl(b.cta_href),
      sanitizeUrl(b.hero_image),
      b.isFeatured ? 1 : 0,
      b.status === 'draft' ? 'draft' : 'published',
      nowIso(),
      id
    );
    writeAuditLog(req.adminUser!.email, 'PAGE_UPDATED', 'page', String(id), { title: sanitizeString(b.title, 80) }, getClientIp(req));
    res.json({ ok: true });
  });

  router.put('/admin/pages/reorder/all', (req: AuthedRequest, res: Response) => {
    const ids: number[] = Array.isArray(req.body?.ids) ? req.body.ids.map(Number).filter(Number.isFinite) : [];
    const stmt = db.prepare('UPDATE pages SET sort_order = ?, updated_at = ? WHERE id = ?');
    const ts = nowIso();
    db.exec('BEGIN');
    try {
      ids.forEach((id, idx) => stmt.run(idx, ts, id));
      db.exec('COMMIT');
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
    writeAuditLog(req.adminUser!.email, 'PAGES_REORDERED', 'page', 'all', { count: ids.length }, getClientIp(req));
    res.json({ ok: true });
  });

  /* ----- Projects Manager ----- */
  router.post('/admin/projects', (req: AuthedRequest, res: Response) => {
    const b = req.body || {};
    const title = sanitizeString(b.title, 180);
    if (!title) {
      res.status(400).json({ error: 'Project title is required.' });
      return;
    }
    const baseSlug = sanitizeSlug(b.slug || title, `project-${Date.now()}`);
    const slug = `${baseSlug}${
      db.prepare('SELECT id FROM projects WHERE slug = ?').get(baseSlug) ? `-${Date.now().toString(36)}` : ''
    }`;
    const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), -1) AS m FROM projects').get() as { m: number }).m;
    const ts = nowIso();
    const r = db
      .prepare(
        `INSERT INTO projects (slug, title, category, short_desc, full_desc, objectives_json, features_json, challenges, solutions, outcomes, tech_stack_json, cover_image, cover_alt, github_url, live_url, status, is_featured, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        slug,
        title,
        sanitizeString(b.category, 80) || 'Web Development',
        sanitizeString(b.short_desc, 500),
        sanitizeString(b.full_desc, 4000),
        JSON.stringify(sanitizeStringArray(b.objectives, 20, 300)),
        JSON.stringify(sanitizeStringArray(b.features, 20, 300)),
        sanitizeString(b.challenges, 2000),
        sanitizeString(b.solutions, 2000),
        sanitizeString(b.outcomes, 2000),
        JSON.stringify(sanitizeStringArray(b.techStack, 20, 60)),
        sanitizeUrl(b.cover_image),
        sanitizeString(b.cover_alt, 250),
        sanitizeUrl(b.github_url),
        sanitizeUrl(b.live_url),
        b.status === 'draft' ? 'draft' : 'published',
        b.isFeatured ? 1 : 0,
        maxOrder + 1,
        ts,
        ts
      );
    const pid = Number(r.lastInsertRowid);
    if (Array.isArray(b.gallery)) {
      const insImg = db.prepare(
        'INSERT INTO project_images (project_id, image_url, caption, alt_text, sort_order) VALUES (?, ?, ?, ?, ?)'
      );
      b.gallery.forEach((g: Record<string, unknown>, idx: number) => {
        const url = sanitizeUrl(g.image_url);
        if (url) insImg.run(pid, url, sanitizeString(g.caption, 200), sanitizeString(g.alt_text, 200), idx);
      });
    }
    writeAuditLog(req.adminUser!.email, 'PROJECT_CREATED', 'project', String(pid), { title }, getClientIp(req));
    res.json({ ok: true, id: pid });
  });

  router.put('/admin/projects/reorder', (req: AuthedRequest, res: Response) => {
    const ids: number[] = Array.isArray(req.body?.ids) ? req.body.ids.map(Number).filter(Number.isFinite) : [];
    const stmt = db.prepare('UPDATE projects SET sort_order = ?, updated_at = ? WHERE id = ?');
    const ts = nowIso();
    db.exec('BEGIN');
    try {
      ids.forEach((id, idx) => stmt.run(idx, ts, id));
      db.exec('COMMIT');
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
    writeAuditLog(req.adminUser!.email, 'PROJECTS_REORDERED', 'project', 'all', { count: ids.length }, getClientIp(req));
    res.json({ ok: true });
  });

  router.put('/admin/projects/:id', (req: AuthedRequest, res: Response) => {
    const id = Number(req.params.id);
    const b = req.body || {};
    const title = sanitizeString(b.title, 180);
    if (!Number.isFinite(id) || !title) {
      res.status(400).json({ error: 'Valid project ID and title required.' });
      return;
    }
    const nextSlug = sanitizeSlug(b.slug || title, `project-${id}`);
    const slugConflict = db.prepare('SELECT id FROM projects WHERE slug = ? AND id != ?').get(nextSlug, id);
    if (slugConflict) {
      res.status(409).json({ error: 'Another project already uses that URL slug.' });
      return;
    }
    const ts = nowIso();
    db.prepare(
      `UPDATE projects SET
        slug = ?, title = ?, category = ?, short_desc = ?, full_desc = ?,
        objectives_json = ?, features_json = ?, challenges = ?, solutions = ?, outcomes = ?,
        tech_stack_json = ?, cover_image = ?, cover_alt = ?, github_url = ?, live_url = ?,
        status = ?, is_featured = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      nextSlug,
      title,
      sanitizeString(b.category, 80) || 'Web Development',
      sanitizeString(b.short_desc, 500),
      sanitizeString(b.full_desc, 4000),
      JSON.stringify(sanitizeStringArray(b.objectives, 20, 300)),
      JSON.stringify(sanitizeStringArray(b.features, 20, 300)),
      sanitizeString(b.challenges, 2000),
      sanitizeString(b.solutions, 2000),
      sanitizeString(b.outcomes, 2000),
      JSON.stringify(sanitizeStringArray(b.techStack, 20, 60)),
      sanitizeUrl(b.cover_image),
      sanitizeString(b.cover_alt, 250),
      sanitizeUrl(b.github_url),
      sanitizeUrl(b.live_url),
      b.status === 'draft' ? 'draft' : 'published',
      b.isFeatured ? 1 : 0,
      ts,
      id
    );

    if (Array.isArray(b.gallery)) {
      db.prepare('DELETE FROM project_images WHERE project_id = ?').run(id);
      const insImg = db.prepare(
        'INSERT INTO project_images (project_id, image_url, caption, alt_text, sort_order) VALUES (?, ?, ?, ?, ?)'
      );
      b.gallery.forEach((g: Record<string, unknown>, idx: number) => {
        const url = sanitizeUrl(g.image_url);
        if (url) insImg.run(id, url, sanitizeString(g.caption, 200), sanitizeString(g.alt_text, 200), idx);
      });
    }
    writeAuditLog(req.adminUser!.email, 'PROJECT_UPDATED', 'project', String(id), { title }, getClientIp(req));
    res.json({ ok: true });
  });

  router.delete('/admin/projects/:id', (req: AuthedRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: 'Invalid ID.' });
      return;
    }
    db.prepare('DELETE FROM projects WHERE id = ?').run(id);
    writeAuditLog(req.adminUser!.email, 'PROJECT_DELETED', 'project', String(id), {}, getClientIp(req));
    res.json({ ok: true });
  });

  /* ----- Skill Categories & Skills Manager ----- */
  const VALID_GALAXY_THEMES = new Set(['programming', 'web', 'cs', 'ai', 'cyber', 'design']);
  const VALID_LEARNING_STATUSES = new Set(['Familiar', 'Practicing', 'Learning']);
  const clampFloat = (val: unknown, min: number, max: number, fallback: number): number => {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, Math.round(n * 100) / 100));
  };
  const cleanStrList = (val: unknown, maxLen = 100): string[] =>
    Array.isArray(val) ? val.map((v) => sanitizeString(v, maxLen)).filter(Boolean).slice(0, 24) : [];

  router.post('/admin/skill-categories', (req: AuthedRequest, res: Response) => {
    const b = req.body || {};
    const name = sanitizeString(b.name, 100);
    if (!name) {
      res.status(400).json({ error: 'Category name is required.' });
      return;
    }
    const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), -1) AS m FROM skill_categories').get() as { m: number }).m;
    const baseSlug = sanitizeSlug(b.slug || name, `cat-${Date.now()}`);
    const slug = `${baseSlug}${
      db.prepare('SELECT id FROM skill_categories WHERE slug = ?').get(baseSlug) ? `-${Date.now().toString(36)}` : ''
    }`;
    const galaxyTheme = VALID_GALAXY_THEMES.has(String(b.galaxy_theme || '')) ? String(b.galaxy_theme) : 'programming';
    const accentHex = /^#[0-9a-fA-F]{3,8}$/.test(String(b.accent_hex || '').trim())
      ? String(b.accent_hex).trim()
      : '#DC263B';
    const r = db
      .prepare(
        `INSERT INTO skill_categories (slug, name, subtitle, icon_name, icon_url, galaxy_theme, accent_hex, orbit_radius, orbit_angle, connections_json, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        slug,
        name,
        sanitizeString(b.subtitle, 160),
        sanitizeString(b.icon_name, 40) || 'code',
        sanitizeUrl(b.icon_url),
        galaxyTheme,
        accentHex,
        clampFloat(b.orbit_radius, 5, 18, 10.6),
        clampFloat(b.orbit_angle, 0, 360, ((maxOrder + 1) * 60) % 360),
        JSON.stringify(cleanStrList(b.connections, 80)),
        maxOrder + 1
      );
    writeAuditLog(req.adminUser!.email, 'SKILL_CATEGORY_CREATED', 'skill_category', String(r.lastInsertRowid), { name }, getClientIp(req));
    res.json({ ok: true, id: Number(r.lastInsertRowid) });
  });

  router.put('/admin/skill-categories/:id', (req: AuthedRequest, res: Response) => {
    const id = Number(req.params.id);
    const b = req.body || {};
    const name = sanitizeString(b.name, 100);
    if (!Number.isFinite(id) || !name) {
      res.status(400).json({ error: 'Category ID and name required.' });
      return;
    }
    const galaxyTheme = VALID_GALAXY_THEMES.has(String(b.galaxy_theme || '')) ? String(b.galaxy_theme) : 'programming';
    const accentHex = /^#[0-9a-fA-F]{3,8}$/.test(String(b.accent_hex || '').trim())
      ? String(b.accent_hex).trim()
      : '#DC263B';
    db.prepare(
      `UPDATE skill_categories SET name = ?, subtitle = ?, icon_name = ?, icon_url = ?, galaxy_theme = ?, accent_hex = ?, orbit_radius = ?, orbit_angle = ?, connections_json = ? WHERE id = ?`
    ).run(
      name,
      sanitizeString(b.subtitle, 160),
      sanitizeString(b.icon_name, 40) || 'code',
      sanitizeUrl(b.icon_url),
      galaxyTheme,
      accentHex,
      clampFloat(b.orbit_radius, 5, 18, 10.6),
      clampFloat(b.orbit_angle, 0, 360, 0),
      JSON.stringify(cleanStrList(b.connections, 80)),
      id
    );
    writeAuditLog(req.adminUser!.email, 'SKILL_CATEGORY_UPDATED', 'skill_category', String(id), { name }, getClientIp(req));
    res.json({ ok: true });
  });

  router.delete('/admin/skill-categories/:id', (req: AuthedRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: 'Invalid ID.' });
      return;
    }
    db.prepare('DELETE FROM skill_categories WHERE id = ?').run(id);
    writeAuditLog(req.adminUser!.email, 'SKILL_CATEGORY_DELETED', 'skill_category', String(id), {}, getClientIp(req));
    res.json({ ok: true });
  });

  router.post('/admin/skills', (req: AuthedRequest, res: Response) => {
    const b = req.body || {};
    const name = sanitizeString(b.name, 100);
    const categoryId = Number(b.category_id);
    if (!name || !Number.isFinite(categoryId)) {
      res.status(400).json({ error: 'Skill name and category are required.' });
      return;
    }
    const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), -1) AS m FROM skills').get() as { m: number }).m;
    const ts = nowIso();
    const level = b.level === 'learning' ? 'learning' : 'core';
    const learningStatus = VALID_LEARNING_STATUSES.has(String(b.learning_status || ''))
      ? String(b.learning_status)
      : level === 'learning'
        ? 'Learning'
        : 'Practicing';
    const r = db
      .prepare(
        `INSERT INTO skills (category_id, name, description, level, learning_status, proficiency, status, icon_name, icon_url, icon_fit, icon_position, image_url, planet_size, orbit_radius, orbit_angle, glow_intensity, related_skills_json, project_examples_json, is_featured, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        categoryId,
        name,
        sanitizeString(b.description, 400),
        level,
        learningStatus,
        sanitizeString(b.proficiency, 40),
        b.status === 'draft' ? 'draft' : 'published',
        sanitizeString(b.icon_name, 40) || 'code',
        sanitizeUrl(b.icon_url),
        b.icon_fit === 'cover' ? 'cover' : 'contain',
        sanitizeString(b.icon_position, 40) || 'center',
        sanitizeUrl(b.image_url),
        clampFloat(b.planet_size, 0.5, 2.0, 1.05),
        clampFloat(b.orbit_radius, 1.5, 7.5, 3.2),
        clampFloat(b.orbit_angle, 0, 360, ((maxOrder + 1) * 65) % 360),
        clampFloat(b.glow_intensity, 0.2, 2.0, 1.05),
        JSON.stringify(cleanStrList(b.relatedSkills, 100)),
        JSON.stringify(cleanStrList(b.projectExamples, 100)),
        b.isFeatured ? 1 : 0,
        maxOrder + 1,
        ts,
        ts
      );
    writeAuditLog(req.adminUser!.email, 'SKILL_CREATED', 'skill', String(r.lastInsertRowid), { name }, getClientIp(req));
    res.json({ ok: true, id: Number(r.lastInsertRowid) });
  });

  router.put('/admin/skills/reorder', (req: AuthedRequest, res: Response) => {
    const ids: number[] = Array.isArray(req.body?.ids) ? req.body.ids.map(Number).filter(Number.isFinite) : [];
    const stmt = db.prepare('UPDATE skills SET sort_order = ?, updated_at = ? WHERE id = ?');
    const ts = nowIso();
    db.exec('BEGIN');
    try {
      ids.forEach((id, idx) => stmt.run(idx, ts, id));
      db.exec('COMMIT');
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
    res.json({ ok: true });
  });

  router.put('/admin/skills/:id', (req: AuthedRequest, res: Response) => {
    const id = Number(req.params.id);
    const b = req.body || {};
    const name = sanitizeString(b.name, 100);
    if (!Number.isFinite(id) || !name) {
      res.status(400).json({ error: 'Skill ID and name required.' });
      return;
    }
    const level = b.level === 'learning' ? 'learning' : 'core';
    const learningStatus = VALID_LEARNING_STATUSES.has(String(b.learning_status || ''))
      ? String(b.learning_status)
      : level === 'learning'
        ? 'Learning'
        : 'Practicing';
    db.prepare(
      `UPDATE skills SET category_id = ?, name = ?, description = ?, level = ?, learning_status = ?, proficiency = ?, status = ?, icon_name = ?, icon_url = ?, icon_fit = ?, icon_position = ?, image_url = ?, planet_size = ?, orbit_radius = ?, orbit_angle = ?, glow_intensity = ?, related_skills_json = ?, project_examples_json = ?, is_featured = ?, updated_at = ? WHERE id = ?`
    ).run(
      Number(b.category_id) || 1,
      name,
      sanitizeString(b.description, 400),
      level,
      learningStatus,
      sanitizeString(b.proficiency, 40),
      b.status === 'draft' ? 'draft' : 'published',
      sanitizeString(b.icon_name, 40) || 'code',
      sanitizeUrl(b.icon_url),
      b.icon_fit === 'cover' ? 'cover' : 'contain',
      sanitizeString(b.icon_position, 40) || 'center',
      sanitizeUrl(b.image_url),
      clampFloat(b.planet_size, 0.5, 2.0, 1.05),
      clampFloat(b.orbit_radius, 1.5, 7.5, 3.2),
      clampFloat(b.orbit_angle, 0, 360, 0),
      clampFloat(b.glow_intensity, 0.2, 2.0, 1.05),
      JSON.stringify(cleanStrList(b.relatedSkills, 100)),
      JSON.stringify(cleanStrList(b.projectExamples, 100)),
      b.isFeatured ? 1 : 0,
      nowIso(),
      id
    );
    writeAuditLog(req.adminUser!.email, 'SKILL_UPDATED', 'skill', String(id), { name }, getClientIp(req));
    res.json({ ok: true });
  });

  router.delete('/admin/skills/:id', (req: AuthedRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: 'Invalid ID.' });
      return;
    }
    db.prepare('DELETE FROM skills WHERE id = ?').run(id);
    writeAuditLog(req.adminUser!.email, 'SKILL_DELETED', 'skill', String(id), {}, getClientIp(req));
    res.json({ ok: true });
  });

  /* ----- Journey Milestones Manager (Syncs with 3D Staircase) ----- */
  router.post('/admin/milestones', (req: AuthedRequest, res: Response) => {
    const b = req.body || {};
    const title = sanitizeString(b.title, 120);
    if (!title) {
      res.status(400).json({ error: 'Milestone title is required.' });
      return;
    }
    const baseSlug = sanitizeSlug(b.slug || title, `milestone-${Date.now()}`);
    const slug = `${baseSlug}${
      db.prepare('SELECT id FROM journey_milestones WHERE slug = ?').get(baseSlug) ? `-${Date.now().toString(36)}` : ''
    }`;
    const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), -1) AS m FROM journey_milestones').get() as { m: number }).m;
    const ts = nowIso();
    const r = db
      .prepare(
        `INSERT INTO journey_milestones (slug, title, subtitle, short_desc, summary, date_label, location, highlights_json, tags_json, image_url, icon_name, doc_url, accent_hex, section_href, section_label, is_featured, sort_order, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        slug,
        title,
        sanitizeString(b.subtitle, 120),
        sanitizeString(b.short_desc, 220),
        sanitizeString(b.summary, 1500),
        sanitizeString(b.date_label, 80),
        sanitizeString(b.location, 120),
        JSON.stringify(sanitizeStringArray(b.highlights, 12, 300)),
        JSON.stringify(sanitizeStringArray(b.tags, 10, 60)),
        sanitizeUrl(b.image_url),
        sanitizeString(b.icon_name, 40) || 'layers',
        sanitizeUrl(b.doc_url),
        sanitizeHexColor(b.accent_hex, '#ED171F'),
        sanitizeUrl(b.section_href) || '#journey',
        sanitizeString(b.section_label, 60) || 'Explore Section',
        b.isFeatured ? 1 : 0,
        maxOrder + 1,
        b.status === 'draft' ? 'draft' : 'published',
        ts,
        ts
      );
    writeAuditLog(req.adminUser!.email, 'MILESTONE_CREATED', 'milestone', String(r.lastInsertRowid), { title }, getClientIp(req));
    res.json({ ok: true, id: Number(r.lastInsertRowid) });
  });

  router.put('/admin/milestones/reorder', (req: AuthedRequest, res: Response) => {
    const ids: number[] = Array.isArray(req.body?.ids) ? req.body.ids.map(Number).filter(Number.isFinite) : [];
    const stmt = db.prepare('UPDATE journey_milestones SET sort_order = ?, updated_at = ? WHERE id = ?');
    const ts = nowIso();
    db.exec('BEGIN');
    try {
      ids.forEach((id, idx) => stmt.run(idx, ts, id));
      db.exec('COMMIT');
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
    writeAuditLog(req.adminUser!.email, 'MILESTONES_REORDERED', 'milestone', 'all', { count: ids.length }, getClientIp(req));
    res.json({ ok: true });
  });

  router.put('/admin/milestones/:id', (req: AuthedRequest, res: Response) => {
    const id = Number(req.params.id);
    const b = req.body || {};
    const title = sanitizeString(b.title, 120);
    if (!Number.isFinite(id) || !title) {
      res.status(400).json({ error: 'Valid milestone ID and title required.' });
      return;
    }
    db.prepare(
      `UPDATE journey_milestones SET
        title = ?, subtitle = ?, short_desc = ?, summary = ?, date_label = ?, location = ?,
        highlights_json = ?, tags_json = ?, image_url = ?, icon_name = ?, doc_url = ?,
        accent_hex = ?, section_href = ?, section_label = ?, is_featured = ?, status = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      title,
      sanitizeString(b.subtitle, 120),
      sanitizeString(b.short_desc, 220),
      sanitizeString(b.summary, 1500),
      sanitizeString(b.date_label, 80),
      sanitizeString(b.location, 120),
      JSON.stringify(sanitizeStringArray(b.highlights, 12, 300)),
      JSON.stringify(sanitizeStringArray(b.tags, 10, 60)),
      sanitizeUrl(b.image_url),
      sanitizeString(b.icon_name, 40) || 'layers',
      sanitizeUrl(b.doc_url),
      sanitizeHexColor(b.accent_hex, '#ED171F'),
      sanitizeUrl(b.section_href) || '#journey',
      sanitizeString(b.section_label, 60) || 'Explore Section',
      b.isFeatured ? 1 : 0,
      b.status === 'draft' ? 'draft' : 'published',
      nowIso(),
      id
    );
    writeAuditLog(req.adminUser!.email, 'MILESTONE_UPDATED', 'milestone', String(id), { title }, getClientIp(req));
    res.json({ ok: true });
  });

  router.delete('/admin/milestones/:id', (req: AuthedRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: 'Invalid ID.' });
      return;
    }
    db.prepare('DELETE FROM journey_milestones WHERE id = ?').run(id);
    writeAuditLog(req.adminUser!.email, 'MILESTONE_DELETED', 'milestone', String(id), {}, getClientIp(req));
    res.json({ ok: true });
  });

  /* ----- Certifications Manager ----- */
  router.post('/admin/certifications', (req: AuthedRequest, res: Response) => {
    const b = req.body || {};
    const name = sanitizeString(b.name, 160);
    if (!name) {
      res.status(400).json({ error: 'Certificate name is required.' });
      return;
    }
    const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), -1) AS m FROM certifications').get() as { m: number }).m;
    const ts = nowIso();
    const r = db
      .prepare(
        `INSERT INTO certifications (name, organization, issue_date, credential_id, verify_url, media_url, description, status, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        name,
        sanitizeString(b.organization, 160),
        sanitizeString(b.issue_date, 60),
        sanitizeString(b.credential_id, 120),
        sanitizeUrl(b.verify_url),
        sanitizeUrl(b.media_url),
        sanitizeString(b.description, 1000),
        b.status === 'draft' ? 'draft' : 'published',
        maxOrder + 1,
        ts,
        ts
      );
    writeAuditLog(req.adminUser!.email, 'CERTIFICATION_CREATED', 'certification', String(r.lastInsertRowid), { name }, getClientIp(req));
    res.json({ ok: true, id: Number(r.lastInsertRowid) });
  });

  router.put('/admin/certifications/reorder', (req: AuthedRequest, res: Response) => {
    const ids: number[] = Array.isArray(req.body?.ids) ? req.body.ids.map(Number).filter(Number.isFinite) : [];
    const stmt = db.prepare('UPDATE certifications SET sort_order = ?, updated_at = ? WHERE id = ?');
    const ts = nowIso();
    db.exec('BEGIN');
    try {
      ids.forEach((id, idx) => stmt.run(idx, ts, id));
      db.exec('COMMIT');
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
    res.json({ ok: true });
  });

  router.put('/admin/certifications/:id', (req: AuthedRequest, res: Response) => {
    const id = Number(req.params.id);
    const b = req.body || {};
    const name = sanitizeString(b.name, 160);
    if (!Number.isFinite(id) || !name) {
      res.status(400).json({ error: 'Valid certification ID and name required.' });
      return;
    }
    db.prepare(
      `UPDATE certifications SET name = ?, organization = ?, issue_date = ?, credential_id = ?, verify_url = ?, media_url = ?, description = ?, status = ?, updated_at = ? WHERE id = ?`
    ).run(
      name,
      sanitizeString(b.organization, 160),
      sanitizeString(b.issue_date, 60),
      sanitizeString(b.credential_id, 120),
      sanitizeUrl(b.verify_url),
      sanitizeUrl(b.media_url),
      sanitizeString(b.description, 1000),
      b.status === 'draft' ? 'draft' : 'published',
      nowIso(),
      id
    );
    writeAuditLog(req.adminUser!.email, 'CERTIFICATION_UPDATED', 'certification', String(id), { name }, getClientIp(req));
    res.json({ ok: true });
  });

  router.delete('/admin/certifications/:id', (req: AuthedRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: 'Invalid ID.' });
      return;
    }
    db.prepare('DELETE FROM certifications WHERE id = ?').run(id);
    writeAuditLog(req.adminUser!.email, 'CERTIFICATION_DELETED', 'certification', String(id), {}, getClientIp(req));
    res.json({ ok: true });
  });

  /* ----- Experience Manager ----- */
  router.post('/admin/experience', (req: AuthedRequest, res: Response) => {
    const b = req.body || {};
    const role = sanitizeString(b.role, 160);
    if (!role) {
      res.status(400).json({ error: 'Role title is required.' });
      return;
    }
    const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), -1) AS m FROM experience_entries').get() as { m: number }).m;
    const ts = nowIso();
    const r = db
      .prepare(
        `INSERT INTO experience_entries (role, organization, date_range, location, description, responsibilities_json, image_url, link_url, status, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        role,
        sanitizeString(b.organization, 160),
        sanitizeString(b.date_range, 80),
        sanitizeString(b.location, 120),
        sanitizeString(b.description, 2000),
        JSON.stringify(sanitizeStringArray(b.responsibilities, 15, 300)),
        sanitizeUrl(b.image_url),
        sanitizeUrl(b.link_url),
        b.status === 'draft' ? 'draft' : 'published',
        maxOrder + 1,
        ts,
        ts
      );
    writeAuditLog(req.adminUser!.email, 'EXPERIENCE_CREATED', 'experience', String(r.lastInsertRowid), { role }, getClientIp(req));
    res.json({ ok: true, id: Number(r.lastInsertRowid) });
  });

  router.put('/admin/experience/reorder', (req: AuthedRequest, res: Response) => {
    const ids: number[] = Array.isArray(req.body?.ids) ? req.body.ids.map(Number).filter(Number.isFinite) : [];
    const stmt = db.prepare('UPDATE experience_entries SET sort_order = ?, updated_at = ? WHERE id = ?');
    const ts = nowIso();
    db.exec('BEGIN');
    try {
      ids.forEach((id, idx) => stmt.run(idx, ts, id));
      db.exec('COMMIT');
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
    res.json({ ok: true });
  });

  router.put('/admin/experience/:id', (req: AuthedRequest, res: Response) => {
    const id = Number(req.params.id);
    const b = req.body || {};
    const role = sanitizeString(b.role, 160);
    if (!Number.isFinite(id) || !role) {
      res.status(400).json({ error: 'Valid experience ID and role required.' });
      return;
    }
    db.prepare(
      `UPDATE experience_entries SET role = ?, organization = ?, date_range = ?, location = ?, description = ?, responsibilities_json = ?, image_url = ?, link_url = ?, status = ?, updated_at = ? WHERE id = ?`
    ).run(
      role,
      sanitizeString(b.organization, 160),
      sanitizeString(b.date_range, 80),
      sanitizeString(b.location, 120),
      sanitizeString(b.description, 2000),
      JSON.stringify(sanitizeStringArray(b.responsibilities, 15, 300)),
      sanitizeUrl(b.image_url),
      sanitizeUrl(b.link_url),
      b.status === 'draft' ? 'draft' : 'published',
      nowIso(),
      id
    );
    writeAuditLog(req.adminUser!.email, 'EXPERIENCE_UPDATED', 'experience', String(id), { role }, getClientIp(req));
    res.json({ ok: true });
  });

  router.delete('/admin/experience/:id', (req: AuthedRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: 'Invalid ID.' });
      return;
    }
    db.prepare('DELETE FROM experience_entries WHERE id = ?').run(id);
    writeAuditLog(req.adminUser!.email, 'EXPERIENCE_DELETED', 'experience', String(id), {}, getClientIp(req));
    res.json({ ok: true });
  });

  /* ----- Achievements Manager ----- */
  router.post('/admin/achievements', (req: AuthedRequest, res: Response) => {
    const b = req.body || {};
    const title = sanitizeString(b.title, 180);
    if (!title) {
      res.status(400).json({ error: 'Achievement title is required.' });
      return;
    }
    const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), -1) AS m FROM achievements').get() as { m: number }).m;
    const ts = nowIso();
    const r = db
      .prepare(
        `INSERT INTO achievements (title, category, issuer_or_event, date_label, description, link_url, image_url, is_featured, status, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        title,
        sanitizeString(b.category, 80) || 'Academic',
        sanitizeString(b.issuer_or_event, 160),
        sanitizeString(b.date_label, 80),
        sanitizeString(b.description, 1500),
        sanitizeUrl(b.link_url),
        sanitizeUrl(b.image_url),
        b.isFeatured ? 1 : 0,
        b.status === 'draft' ? 'draft' : 'published',
        maxOrder + 1,
        ts,
        ts
      );
    writeAuditLog(req.adminUser!.email, 'ACHIEVEMENT_CREATED', 'achievement', String(r.lastInsertRowid), { title }, getClientIp(req));
    res.json({ ok: true, id: Number(r.lastInsertRowid) });
  });

  router.put('/admin/achievements/reorder', (req: AuthedRequest, res: Response) => {
    const ids: number[] = Array.isArray(req.body?.ids) ? req.body.ids.map(Number).filter(Number.isFinite) : [];
    const stmt = db.prepare('UPDATE achievements SET sort_order = ?, updated_at = ? WHERE id = ?');
    const ts = nowIso();
    db.exec('BEGIN');
    try {
      ids.forEach((id, idx) => stmt.run(idx, ts, id));
      db.exec('COMMIT');
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
    res.json({ ok: true });
  });

  router.put('/admin/achievements/:id', (req: AuthedRequest, res: Response) => {
    const id = Number(req.params.id);
    const b = req.body || {};
    const title = sanitizeString(b.title, 180);
    if (!Number.isFinite(id) || !title) {
      res.status(400).json({ error: 'Valid achievement ID and title required.' });
      return;
    }
    db.prepare(
      `UPDATE achievements SET title = ?, category = ?, issuer_or_event = ?, date_label = ?, description = ?, link_url = ?, image_url = ?, is_featured = ?, status = ?, updated_at = ? WHERE id = ?`
    ).run(
      title,
      sanitizeString(b.category, 80) || 'Academic',
      sanitizeString(b.issuer_or_event, 160),
      sanitizeString(b.date_label, 80),
      sanitizeString(b.description, 1500),
      sanitizeUrl(b.link_url),
      sanitizeUrl(b.image_url),
      b.isFeatured ? 1 : 0,
      b.status === 'draft' ? 'draft' : 'published',
      nowIso(),
      id
    );
    writeAuditLog(req.adminUser!.email, 'ACHIEVEMENT_UPDATED', 'achievement', String(id), { title }, getClientIp(req));
    res.json({ ok: true });
  });

  router.delete('/admin/achievements/:id', (req: AuthedRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: 'Invalid ID.' });
      return;
    }
    db.prepare('DELETE FROM achievements WHERE id = ?').run(id);
    writeAuditLog(req.adminUser!.email, 'ACHIEVEMENT_DELETED', 'achievement', String(id), {}, getClientIp(req));
    res.json({ ok: true });
  });

  /* ----- Education Manager ----- */
  router.post('/admin/education', (req: AuthedRequest, res: Response) => {
    const b = req.body || {};
    const institution = sanitizeString(b.institution, 200);
    if (!institution) {
      res.status(400).json({ error: 'Institution name is required.' });
      return;
    }
    const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), -1) AS m FROM education_records').get() as { m: number }).m;
    const ts = nowIso();
    const r = db
      .prepare(
        `INSERT INTO education_records (institution, degree, field_of_study, date_range, location, description, image_url, doc_url, status, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        institution,
        sanitizeString(b.degree, 140),
        sanitizeString(b.field_of_study, 140),
        sanitizeString(b.date_range, 80),
        sanitizeString(b.location, 140),
        sanitizeString(b.description, 1500),
        sanitizeUrl(b.image_url),
        sanitizeUrl(b.doc_url),
        b.status === 'draft' ? 'draft' : 'published',
        maxOrder + 1,
        ts,
        ts
      );
    writeAuditLog(req.adminUser!.email, 'EDUCATION_CREATED', 'education', String(r.lastInsertRowid), { institution }, getClientIp(req));
    res.json({ ok: true, id: Number(r.lastInsertRowid) });
  });

  router.put('/admin/education/reorder', (req: AuthedRequest, res: Response) => {
    const ids: number[] = Array.isArray(req.body?.ids) ? req.body.ids.map(Number).filter(Number.isFinite) : [];
    const stmt = db.prepare('UPDATE education_records SET sort_order = ?, updated_at = ? WHERE id = ?');
    const ts = nowIso();
    db.exec('BEGIN');
    try {
      ids.forEach((id, idx) => stmt.run(idx, ts, id));
      db.exec('COMMIT');
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
    writeAuditLog(req.adminUser!.email, 'EDUCATION_REORDERED', 'education', 'all', { count: ids.length }, getClientIp(req));
    res.json({ ok: true });
  });

  router.put('/admin/education/:id', (req: AuthedRequest, res: Response) => {
    const id = Number(req.params.id);
    const b = req.body || {};
    const institution = sanitizeString(b.institution, 200);
    if (!Number.isFinite(id) || !institution) {
      res.status(400).json({ error: 'Valid education ID and institution required.' });
      return;
    }
    db.prepare(
      `UPDATE education_records SET institution = ?, degree = ?, field_of_study = ?, date_range = ?, location = ?, description = ?, image_url = ?, doc_url = ?, status = ?, updated_at = ? WHERE id = ?`
    ).run(
      institution,
      sanitizeString(b.degree, 140),
      sanitizeString(b.field_of_study, 140),
      sanitizeString(b.date_range, 80),
      sanitizeString(b.location, 140),
      sanitizeString(b.description, 1500),
      sanitizeUrl(b.image_url),
      sanitizeUrl(b.doc_url),
      b.status === 'draft' ? 'draft' : 'published',
      nowIso(),
      id
    );
    writeAuditLog(req.adminUser!.email, 'EDUCATION_UPDATED', 'education', String(id), { institution }, getClientIp(req));
    res.json({ ok: true });
  });

  router.delete('/admin/education/:id', (req: AuthedRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: 'Invalid ID.' });
      return;
    }
    db.prepare('DELETE FROM education_records WHERE id = ?').run(id);
    writeAuditLog(req.adminUser!.email, 'EDUCATION_DELETED', 'education', String(id), {}, getClientIp(req));
    res.json({ ok: true });
  });

  /* ----- Social Links Manager ----- */
  router.post('/admin/social-links', (req: AuthedRequest, res: Response) => {
    const b = req.body || {};
    const platform = sanitizeString(b.platform, 60);
    const url = sanitizeUrl(b.url, false);
    if (!platform || !url) {
      res.status(400).json({ error: 'Platform name and valid URL are required.' });
      return;
    }
    const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), -1) AS m FROM social_links').get() as { m: number }).m;
    const r = db
      .prepare('INSERT INTO social_links (platform, label, url, icon_name, is_visible, sort_order) VALUES (?, ?, ?, ?, ?, ?)')
      .run(platform, sanitizeString(b.label, 80) || platform, url, sanitizeString(b.icon_name, 40) || 'link', b.isVisible === false ? 0 : 1, maxOrder + 1);
    writeAuditLog(req.adminUser!.email, 'SOCIAL_CREATED', 'social_link', String(r.lastInsertRowid), { platform }, getClientIp(req));
    res.json({ ok: true, id: Number(r.lastInsertRowid) });
  });

  router.put('/admin/social-links/:id', (req: AuthedRequest, res: Response) => {
    const id = Number(req.params.id);
    const b = req.body || {};
    const platform = sanitizeString(b.platform, 60);
    const url = sanitizeUrl(b.url, false);
    if (!Number.isFinite(id) || !platform || !url) {
      res.status(400).json({ error: 'Valid ID, platform, and URL required.' });
      return;
    }
    db.prepare('UPDATE social_links SET platform = ?, label = ?, url = ?, icon_name = ?, is_visible = ? WHERE id = ?').run(
      platform,
      sanitizeString(b.label, 80) || platform,
      url,
      sanitizeString(b.icon_name, 40) || 'link',
      b.isVisible === false ? 0 : 1,
      id
    );
    writeAuditLog(req.adminUser!.email, 'SOCIAL_UPDATED', 'social_link', String(id), { platform }, getClientIp(req));
    res.json({ ok: true });
  });

  router.delete('/admin/social-links/:id', (req: AuthedRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: 'Invalid ID.' });
      return;
    }
    db.prepare('DELETE FROM social_links WHERE id = ?').run(id);
    writeAuditLog(req.adminUser!.email, 'SOCIAL_DELETED', 'social_link', String(id), {}, getClientIp(req));
    res.json({ ok: true });
  });

  /* ----- Language & Translations Manager ----- */
  router.post('/admin/languages', (req: AuthedRequest, res: Response) => {
    const b = req.body || {};
    const code = sanitizeSlug(b.code, '').slice(0, 12);
    const name = sanitizeString(b.name, 60);
    const nativeName = sanitizeString(b.native_name, 60) || name;
    if (!code || !name) {
      res.status(400).json({ error: 'Language code (e.g. hi, mr, es) and name are required.' });
      return;
    }
    const maxOrder = (db.prepare('SELECT COALESCE(MAX(sort_order), -1) AS m FROM languages').get() as { m: number }).m;
    db.prepare(
      `INSERT INTO languages (code, name, native_name, is_default, is_active, sort_order)
       VALUES (?, ?, ?, 0, 1, ?)
       ON CONFLICT(code) DO UPDATE SET name = excluded.name, native_name = excluded.native_name, is_active = 1`
    ).run(code, name, nativeName, maxOrder + 1);
    writeAuditLog(req.adminUser!.email, 'LANGUAGE_SAVED', 'language', code, { name }, getClientIp(req));
    res.json({ ok: true, code });
  });

  router.put('/admin/languages/:code', (req: AuthedRequest, res: Response) => {
    const code = sanitizeSlug(req.params.code, '');
    const b = req.body || {};
    if (!code) {
      res.status(400).json({ error: 'Invalid language code.' });
      return;
    }
    if (b.isDefault) {
      db.exec('UPDATE languages SET is_default = 0');
      db.prepare('UPDATE languages SET is_default = 1, is_active = 1 WHERE code = ?').run(code);
    }
    if (typeof b.isActive === 'boolean') {
      db.prepare('UPDATE languages SET is_active = ? WHERE code = ?').run(b.isActive ? 1 : 0, code);
    }
    if (b.name) {
      db.prepare('UPDATE languages SET name = ?, native_name = ? WHERE code = ?').run(
        sanitizeString(b.name, 60),
        sanitizeString(b.native_name, 60) || sanitizeString(b.name, 60),
        code
      );
    }
    writeAuditLog(req.adminUser!.email, 'LANGUAGE_UPDATED', 'language', code, {}, getClientIp(req));
    res.json({ ok: true });
  });

  router.delete('/admin/languages/:code', (req: AuthedRequest, res: Response) => {
    const code = sanitizeSlug(req.params.code, '');
    if (!code || code === 'en') {
      res.status(400).json({ error: 'Default English language cannot be deleted.' });
      return;
    }
    db.prepare('DELETE FROM languages WHERE code = ?').run(code);
    writeAuditLog(req.adminUser!.email, 'LANGUAGE_DELETED', 'language', code, {}, getClientIp(req));
    res.json({ ok: true });
  });

  router.put('/admin/translations', (req: AuthedRequest, res: Response) => {
    const entries = Array.isArray(req.body?.entries) ? req.body.entries : [req.body];
    const ts = nowIso();
    const stmt = db.prepare(
      `INSERT INTO translations (lang_code, entity_type, entity_id, field_key, value, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(lang_code, entity_type, entity_id, field_key)
       DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
    );
    db.exec('BEGIN');
    try {
      for (const e of entries) {
        if (!e) continue;
        const lang = sanitizeSlug(e.lang_code, '');
        const entityType = sanitizeString(e.entity_type, 60);
        const entityId = sanitizeString(String(e.entity_id ?? ''), 80);
        const fieldKey = sanitizeString(e.field_key, 80);
        const value = sanitizeString(e.value, 4000);
        if (lang && entityType && entityId && fieldKey) {
          stmt.run(lang, entityType, entityId, fieldKey, value, ts);
        }
      }
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
    writeAuditLog(req.adminUser!.email, 'TRANSLATIONS_UPDATED', 'translations', String(entries.length), {}, getClientIp(req));
    res.json({ ok: true });
  });

  /* ----- Media Library (Secure Upload, Preview Metadata, Rename, Replace, Delete) ----- */
  router.post(
    '/admin/media/upload',
    express.raw({ type: '*/*', limit: '10mb' }),
    (req: AuthedRequest, res: Response) => {
      const rawName = sanitizeString(req.headers['x-filename'], 180) || 'upload.png';
      const folder = sanitizeFolder(req.headers['x-folder']);
      const altText = sanitizeString(req.headers['x-alt-text'], 240);
      const replaceId = Number(req.headers['x-replace-id'] || 0);
      const buf = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);

      const check = validateUploadedFile(rawName, buf);
      if (!check.ok) {
        res.status(400).json({ error: check.error });
        return;
      }

      const folderDir = path.resolve(UPLOADS_DIR, folder);
      fs.mkdirSync(folderDir, { recursive: true });
      const baseStem = sanitizeSlug(path.basename(rawName, check.ext), 'asset').slice(0, 48);
      const storedName = `${baseStem}-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}${check.ext}`;
      const diskPath = path.resolve(folderDir, storedName);
      if (!diskPath.startsWith(UPLOADS_DIR)) {
        res.status(400).json({ error: 'Invalid target folder.' });
        return;
      }

      fs.writeFileSync(diskPath, check.cleanBuffer);
      const publicUrl = `/uploads/${folder}/${storedName}`;
      const ts = nowIso();
      const dims = extractImageDimensions(check.ext, check.cleanBuffer);

      if (replaceId > 0) {
        const prev = db.prepare('SELECT * FROM media_files WHERE id = ?').get(replaceId) as
          | { url: string }
          | undefined;
        if (prev && prev.url.startsWith('/uploads/')) {
          const oldDisk = path.resolve(UPLOADS_DIR, prev.url.replace(/^\/uploads\//, ''));
          if (oldDisk.startsWith(UPLOADS_DIR) && fs.existsSync(oldDisk)) {
            fs.unlinkSync(oldDisk);
          }
        }
        db.prepare(
          'UPDATE media_files SET filename = ?, original_name = ?, url = ?, mime_type = ?, size_bytes = ?, width = ?, height = ?, folder = ?, alt_text = ?, updated_at = ? WHERE id = ?'
        ).run(
          storedName,
          rawName,
          publicUrl,
          check.mime,
          check.cleanBuffer.length,
          dims.width,
          dims.height,
          folder,
          altText || rawName,
          ts,
          replaceId
        );
        writeAuditLog(req.adminUser!.email, 'MEDIA_REPLACED', 'media', String(replaceId), { url: publicUrl }, getClientIp(req));
        res.json({
          ok: true,
          id: replaceId,
          filename: storedName,
          url: publicUrl,
          mime_type: check.mime,
          size_bytes: check.cleanBuffer.length,
          width: dims.width,
          height: dims.height,
          folder,
          alt_text: altText || rawName
        });
        return;
      }

      const r = db
        .prepare(
          `INSERT INTO media_files (filename, original_name, url, mime_type, size_bytes, width, height, folder, alt_text, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          storedName,
          rawName,
          publicUrl,
          check.mime,
          check.cleanBuffer.length,
          dims.width,
          dims.height,
          folder,
          altText || baseStem,
          ts,
          ts
        );

      writeAuditLog(req.adminUser!.email, 'MEDIA_UPLOADED', 'media', String(r.lastInsertRowid), { url: publicUrl, folder }, getClientIp(req));
      res.json({
        ok: true,
        id: Number(r.lastInsertRowid),
        filename: storedName,
        url: publicUrl,
        mime_type: check.mime,
        size_bytes: check.cleanBuffer.length,
        width: dims.width,
        height: dims.height,
        folder,
        alt_text: altText || baseStem
      });
    }
  );

  router.put('/admin/media/:id', (req: AuthedRequest, res: Response) => {
    const id = Number(req.params.id);
    const b = req.body || {};
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: 'Invalid media ID.' });
      return;
    }
    db.prepare('UPDATE media_files SET original_name = ?, alt_text = ?, folder = ?, updated_at = ? WHERE id = ?').run(
      sanitizeString(b.original_name, 160),
      sanitizeString(b.alt_text, 240),
      sanitizeFolder(b.folder),
      nowIso(),
      id
    );
    writeAuditLog(req.adminUser!.email, 'MEDIA_UPDATED', 'media', String(id), {}, getClientIp(req));
    res.json({ ok: true });
  });

  router.delete('/admin/media/:id', (req: AuthedRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: 'Invalid media ID.' });
      return;
    }
    const row = db.prepare('SELECT url FROM media_files WHERE id = ?').get(id) as { url: string } | undefined;
    if (row) {
      const usedBy = getMediaUsageMap()[row.url] || [];
      if (usedBy.length > 0 && req.query.force !== '1') {
        res.status(409).json({
          error: `This file is currently referenced by ${usedBy.length} item(s). Confirm force deletion to proceed.`,
          usedBy
        });
        return;
      }
      if (row.url.startsWith('/uploads/')) {
        const disk = path.resolve(UPLOADS_DIR, row.url.replace(/^\/uploads\//, ''));
        if (disk.startsWith(UPLOADS_DIR) && fs.existsSync(disk)) {
          fs.unlinkSync(disk);
        }
      }
    }
    db.prepare('DELETE FROM media_files WHERE id = ?').run(id);
    writeAuditLog(req.adminUser!.email, 'MEDIA_DELETED', 'media', String(id), { url: row?.url || '', force: req.query.force === '1' }, getClientIp(req));
    res.json({ ok: true });
  });

  /* ----- Publish, Revision History & Rollback ----- */
  router.post('/admin/publish', (req: AuthedRequest, res: Response) => {
    const summary = sanitizeString(req.body?.summary, 280) || 'Published portfolio updates';
    const result = publishDraftSnapshot(req.adminUser!.email, summary);
    writeAuditLog(req.adminUser!.email, 'SITE_PUBLISHED', 'revision', String(result.versionNum), { summary }, getClientIp(req));
    res.json({ ok: true, ...result });
  });

  router.post('/admin/revisions/:id/restore', (req: AuthedRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: 'Invalid revision ID.' });
      return;
    }
    const rev = db.prepare('SELECT * FROM revisions WHERE id = ?').get(id) as
      | { id: number; version_num: number; snapshot_json: string }
      | undefined;
    if (!rev) {
      res.status(404).json({ error: 'Revision not found.' });
      return;
    }
    const snapshot = JSON.parse(rev.snapshot_json) as ReturnType<typeof assembleDraftState>;
    restoreSnapshotToDraft(snapshot);
    let publishedMeta = null;
    if (req.body?.alsoPublish !== false) {
      publishedMeta = publishDraftSnapshot(req.adminUser!.email, `Restored snapshot v${rev.version_num}`);
    }
    writeAuditLog(req.adminUser!.email, 'REVISION_RESTORED', 'revision', String(rev.version_num), {}, getClientIp(req));
    res.json({ ok: true, restoredVersion: rev.version_num, publishedMeta });
  });

  /* ----- Manual Production Build & Deployment ----- */
  router.get('/admin/deploy/status', (_req: AuthedRequest, res: Response) => {
    res.json(getDeployStatusSnapshot());
  });

  router.post('/admin/deploy/trigger', (req: AuthedRequest, res: Response) => {
    const rawTarget = req.body?.target === 'preview-build' ? 'preview-build' : 'production';
    const summary = sanitizeString(req.body?.summary, 280) || 'Manual CMS production deployment';
    const publishBeforeBuild = req.body?.publishBeforeBuild !== false;
    const runTypeCheck = req.body?.runTypeCheck !== false;

    try {
      const run = triggerManualDeploy({
        actorEmail: req.adminUser!.email,
        ip: getClientIp(req),
        target: rawTarget,
        summary,
        publishBeforeBuild,
        runTypeCheck
      });
      res.status(202).json({ ok: true, run });
    } catch (err) {
      if (err instanceof DeployConflictError) {
        res.status(409).json({ error: err.message });
        return;
      }
      res.status(500).json({ error: err instanceof Error ? err.message : 'Unable to start build.' });
    }
  });

  router.get('/admin/deploy/runs/:id', (req: AuthedRequest, res: Response) => {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: 'Invalid deployment run ID.' });
      return;
    }
    const run = getDeployRunById(id);
    if (!run) {
      res.status(404).json({ error: 'Deployment run not found.' });
      return;
    }
    res.json({ run });
  });

  /* ----- Database Backup & Restore ----- */
  router.get('/admin/backup', requireRole(['super_admin']), (req: AuthedRequest, res: Response) => {
    const draft = assembleDraftState();
    const published = getPublishedSnapshot();
    const backup = {
      exportedAt: nowIso(),
      exportedBy: req.adminUser!.email,
      schemaVersion: 1,
      draft,
      published
    };
    writeAuditLog(req.adminUser!.email, 'BACKUP_EXPORTED', 'database', 'json', {}, getClientIp(req));
    res.setHeader('Content-Disposition', `attachment; filename="portfolio-cms-backup-${Date.now()}.json"`);
    res.json(backup);
  });

  router.post('/admin/backup/restore', requireRole(['super_admin']), (req: AuthedRequest, res: Response) => {
    const draft = req.body?.draft;
    if (!draft || typeof draft !== 'object' || !draft.settings) {
      res.status(400).json({ error: 'Invalid backup payload structure.' });
      return;
    }
    restoreSnapshotToDraft(draft);
    publishDraftSnapshot(req.adminUser!.email, 'Restored from uploaded database backup');
    writeAuditLog(req.adminUser!.email, 'BACKUP_RESTORED', 'database', 'json', {}, getClientIp(req));
    res.json({ ok: true });
  });

  /* ----- Admin Account Security (Password, TOTP 2FA, Recovery Key, Users) ----- */
  router.post('/admin/account/password', (req: AuthedRequest, res: Response) => {
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    if (!verifyPassword(currentPassword, req.adminUser!.password_hash)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }
    if (newPassword.length < 8) {
      res.status(400).json({ error: 'New password must be at least 8 characters.' });
      return;
    }
    db.prepare('UPDATE admin_users SET password_hash = ?, updated_at = ? WHERE id = ?').run(
      hashPassword(newPassword),
      nowIso(),
      req.adminUser!.id
    );
    writeAuditLog(req.adminUser!.email, 'PASSWORD_CHANGED', 'admin_user', String(req.adminUser!.id), {}, getClientIp(req));
    res.json({ ok: true });
  });

  router.post('/admin/account/recovery-key', (req: AuthedRequest, res: Response) => {
    const newKey = randomRecoveryKey();
    db.prepare('UPDATE admin_users SET recovery_key_hash = ?, updated_at = ? WHERE id = ?').run(
      sha256Hex(newKey),
      nowIso(),
      req.adminUser!.id
    );
    writeAuditLog(req.adminUser!.email, 'RECOVERY_KEY_ROTATED', 'admin_user', String(req.adminUser!.id), {}, getClientIp(req));
    res.json({ ok: true, recoveryKey: newKey });
  });

  router.post('/admin/account/2fa/setup', (req: AuthedRequest, res: Response) => {
    const secret = generateTotpSecret(20);
    db.prepare('UPDATE admin_users SET totp_secret = ?, totp_enabled = 0, updated_at = ? WHERE id = ?').run(
      secret,
      nowIso(),
      req.adminUser!.id
    );
    const otpauthUri = buildOtpAuthUri(req.adminUser!.email, 'Sarthak Portfolio CMS', secret);
    res.json({ ok: true, secret, otpauthUri });
  });

  router.post('/admin/account/2fa/enable', (req: AuthedRequest, res: Response) => {
    const code = sanitizeString(req.body?.code, 16);
    if (!req.adminUser!.totp_secret || !verifyTotpCode(req.adminUser!.totp_secret, code)) {
      res.status(400).json({ error: 'Invalid 6-digit verification code. Scan the secret first and enter the live code.' });
      return;
    }
    db.prepare('UPDATE admin_users SET totp_enabled = 1, updated_at = ? WHERE id = ?').run(nowIso(), req.adminUser!.id);
    writeAuditLog(req.adminUser!.email, '2FA_ENABLED', 'admin_user', String(req.adminUser!.id), {}, getClientIp(req));
    res.json({ ok: true });
  });

  router.post('/admin/account/2fa/disable', (req: AuthedRequest, res: Response) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!verifyPassword(password, req.adminUser!.password_hash)) {
      res.status(401).json({ error: 'Password confirmation failed.' });
      return;
    }
    db.prepare("UPDATE admin_users SET totp_enabled = 0, totp_secret = '', updated_at = ? WHERE id = ?").run(
      nowIso(),
      req.adminUser!.id
    );
    writeAuditLog(req.adminUser!.email, '2FA_DISABLED', 'admin_user', String(req.adminUser!.id), {}, getClientIp(req));
    res.json({ ok: true });
  });

  router.post('/admin/users', requireRole(['super_admin']), (req: AuthedRequest, res: Response) => {
    const email = sanitizeString(req.body?.email, 254).toLowerCase();
    const name = sanitizeString(req.body?.name, 120) || 'Portfolio Editor';
    const role = req.body?.role === 'super_admin' ? 'super_admin' : 'editor';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!isValidEmail(email) || password.length < 8) {
      res.status(400).json({ error: 'Valid email and password (min 8 chars) required.' });
      return;
    }
    if (db.prepare('SELECT id FROM admin_users WHERE email = ?').get(email)) {
      res.status(409).json({ error: 'An admin user with that email already exists.' });
      return;
    }
    const ts = nowIso();
    const recovery = randomRecoveryKey();
    const r = db
      .prepare(
        `INSERT INTO admin_users (email, name, role, password_hash, recovery_key_hash, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(email, name, role, hashPassword(password), sha256Hex(recovery), ts, ts);
    writeAuditLog(req.adminUser!.email, 'ADMIN_USER_CREATED', 'admin_user', String(r.lastInsertRowid), { email, role }, getClientIp(req));
    res.json({ ok: true, id: Number(r.lastInsertRowid), recoveryKey: recovery });
  });

  return router;
}
