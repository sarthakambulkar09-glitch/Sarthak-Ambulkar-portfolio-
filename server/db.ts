import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { hashPassword, isValidEmail, randomRecoveryKey, sha256Hex } from './security.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const DB_PATH = path.resolve(DATA_DIR, 'portfolio.db');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

export const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export function nowIso(): string {
  return new Date().toISOString();
}

export function initSchema(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'super_admin',
      password_hash TEXT NOT NULL,
      totp_secret TEXT NOT NULL DEFAULT '',
      totp_enabled INTEGER NOT NULL DEFAULT 0,
      recovery_key_hash TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      last_login_at TEXT
    );

    CREATE TABLE IF NOT EXISTS admin_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      ip TEXT NOT NULL DEFAULT '',
      user_agent TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS login_attempts (
      attempt_key TEXT PRIMARY KEY,
      fail_count INTEGER NOT NULL DEFAULT 0,
      locked_until TEXT,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS pages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      nav_label TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_visible INTEGER NOT NULL DEFAULT 1,
      hero_title TEXT NOT NULL DEFAULT '',
      hero_subtitle TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      cta_label TEXT NOT NULL DEFAULT '',
      cta_href TEXT NOT NULL DEFAULT '',
      hero_image TEXT NOT NULL DEFAULT '',
      is_featured INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'published',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Web Development',
      short_desc TEXT NOT NULL DEFAULT '',
      full_desc TEXT NOT NULL DEFAULT '',
      objectives_json TEXT NOT NULL DEFAULT '[]',
      features_json TEXT NOT NULL DEFAULT '[]',
      challenges TEXT NOT NULL DEFAULT '',
      solutions TEXT NOT NULL DEFAULT '',
      outcomes TEXT NOT NULL DEFAULT '',
      tech_stack_json TEXT NOT NULL DEFAULT '[]',
      cover_image TEXT NOT NULL DEFAULT '',
      cover_alt TEXT NOT NULL DEFAULT '',
      github_url TEXT NOT NULL DEFAULT '',
      live_url TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'published',
      is_featured INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS project_images (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      image_url TEXT NOT NULL,
      caption TEXT NOT NULL DEFAULT '',
      alt_text TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS skill_categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      subtitle TEXT NOT NULL DEFAULT '',
      icon_name TEXT NOT NULL DEFAULT 'code',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL REFERENCES skill_categories(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      level TEXT NOT NULL DEFAULT 'core',
      icon_name TEXT NOT NULL DEFAULT 'code',
      icon_url TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      is_featured INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS journey_milestones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL DEFAULT '',
      short_desc TEXT NOT NULL DEFAULT '',
      summary TEXT NOT NULL DEFAULT '',
      date_label TEXT NOT NULL DEFAULT '',
      location TEXT NOT NULL DEFAULT '',
      highlights_json TEXT NOT NULL DEFAULT '[]',
      tags_json TEXT NOT NULL DEFAULT '[]',
      image_url TEXT NOT NULL DEFAULT '',
      icon_name TEXT NOT NULL DEFAULT 'layers',
      doc_url TEXT NOT NULL DEFAULT '',
      accent_hex TEXT NOT NULL DEFAULT '#ED171F',
      section_href TEXT NOT NULL DEFAULT '#journey',
      section_label TEXT NOT NULL DEFAULT 'Explore Section',
      is_featured INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'published',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS certifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      organization TEXT NOT NULL DEFAULT '',
      issue_date TEXT NOT NULL DEFAULT '',
      credential_id TEXT NOT NULL DEFAULT '',
      verify_url TEXT NOT NULL DEFAULT '',
      media_url TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'published',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS experience_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      role TEXT NOT NULL,
      organization TEXT NOT NULL DEFAULT '',
      date_range TEXT NOT NULL DEFAULT '',
      location TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      responsibilities_json TEXT NOT NULL DEFAULT '[]',
      image_url TEXT NOT NULL DEFAULT '',
      link_url TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'published',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS achievements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Academic',
      issuer_or_event TEXT NOT NULL DEFAULT '',
      date_label TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      link_url TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      is_featured INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'published',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS education_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      institution TEXT NOT NULL,
      degree TEXT NOT NULL DEFAULT '',
      field_of_study TEXT NOT NULL DEFAULT '',
      date_range TEXT NOT NULL DEFAULT '',
      location TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      doc_url TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'published',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS social_links (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      platform TEXT NOT NULL,
      label TEXT NOT NULL,
      url TEXT NOT NULL,
      icon_name TEXT NOT NULL DEFAULT 'link',
      is_visible INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS languages (
      code TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      native_name TEXT NOT NULL,
      is_default INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS translations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      lang_code TEXT NOT NULL REFERENCES languages(code) ON DELETE CASCADE,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      field_key TEXT NOT NULL,
      value TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL,
      UNIQUE(lang_code, entity_type, entity_id, field_key)
    );

    CREATE TABLE IF NOT EXISTS media_files (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      filename TEXT NOT NULL,
      original_name TEXT NOT NULL,
      url TEXT NOT NULL UNIQUE,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL DEFAULT 0,
      folder TEXT NOT NULL DEFAULT 'general',
      alt_text TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS revisions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      version_num INTEGER NOT NULL,
      summary TEXT NOT NULL,
      actor_email TEXT NOT NULL DEFAULT 'system',
      snapshot_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS published_state (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      version_num INTEGER NOT NULL DEFAULT 1,
      snapshot_json TEXT NOT NULL,
      published_at TEXT NOT NULL,
      published_by TEXT NOT NULL DEFAULT 'system'
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      actor_email TEXT NOT NULL,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL DEFAULT '',
      entity_id TEXT NOT NULL DEFAULT '',
      details_json TEXT NOT NULL DEFAULT '{}',
      ip TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );
  `);
}

function getSetting<T>(key: string, fallback: T): T {
  const row = db.prepare('SELECT value_json FROM site_settings WHERE key = ?').get(key) as
    | { value_json: string }
    | undefined;
  if (!row) return fallback;
  try {
    return JSON.parse(row.value_json) as T;
  } catch {
    return fallback;
  }
}

export function setSetting(key: string, value: unknown): void {
  const ts = nowIso();
  db.prepare(
    `INSERT INTO site_settings (key, value_json, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`
  ).run(key, JSON.stringify(value), ts);
}

function parseJsonArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function assembleDraftState() {
  const settings = {
    profile: getSetting('profile', {}),
    contact: getSetting('contact', {}),
    typography: getSetting('typography', {}),
    appearance: getSetting('appearance', {}),
    animations: getSetting('animations', {}),
    seo: getSetting('seo', {}),
    navigation: getSetting('navigation', {}),
    admin_access: getSetting('admin_access', {})
  };

  const pages = db.prepare('SELECT * FROM pages ORDER BY sort_order ASC, id ASC').all() as Array<Record<string, unknown>>;

  const projectRows = db
    .prepare('SELECT * FROM projects ORDER BY sort_order ASC, id ASC')
    .all() as Array<Record<string, unknown>>;
  const imageRows = db
    .prepare('SELECT * FROM project_images ORDER BY sort_order ASC, id ASC')
    .all() as Array<Record<string, unknown>>;

  const imagesByProject = new Map<number, Array<Record<string, unknown>>>();
  for (const img of imageRows) {
    const pid = Number(img.project_id);
    if (!imagesByProject.has(pid)) imagesByProject.set(pid, []);
    imagesByProject.get(pid)!.push(img);
  }

  const projects: Array<Record<string, unknown>> = projectRows.map((p) => ({
    ...p,
    objectives: parseJsonArray(String(p.objectives_json || '[]')),
    features: parseJsonArray(String(p.features_json || '[]')),
    techStack: parseJsonArray(String(p.tech_stack_json || '[]')),
    isFeatured: Boolean(p.is_featured),
    gallery: imagesByProject.get(Number(p.id)) || []
  }));

  const skillCategories = db
    .prepare('SELECT * FROM skill_categories ORDER BY sort_order ASC, id ASC')
    .all() as Array<Record<string, unknown>>;
  const skills: Array<Record<string, unknown>> = (
    db.prepare('SELECT * FROM skills ORDER BY sort_order ASC, id ASC').all() as Array<Record<string, unknown>>
  ).map((s) => ({
    ...s,
    isFeatured: Boolean(s.is_featured)
  }));

  const milestones: Array<Record<string, unknown>> = (
    db
      .prepare('SELECT * FROM journey_milestones ORDER BY sort_order ASC, id ASC')
      .all() as Array<Record<string, unknown>>
  ).map((m) => ({
    ...m,
    highlights: parseJsonArray(String(m.highlights_json || '[]')),
    tags: parseJsonArray(String(m.tags_json || '[]')),
    isFeatured: Boolean(m.is_featured)
  }));

  const certifications = db
    .prepare('SELECT * FROM certifications ORDER BY sort_order ASC, id ASC')
    .all() as Array<Record<string, unknown>>;

  const experience: Array<Record<string, unknown>> = (
    db
      .prepare('SELECT * FROM experience_entries ORDER BY sort_order ASC, id ASC')
      .all() as Array<Record<string, unknown>>
  ).map((e) => ({
    ...e,
    responsibilities: parseJsonArray(String(e.responsibilities_json || '[]'))
  }));

  const achievements: Array<Record<string, unknown>> = (
    db
      .prepare('SELECT * FROM achievements ORDER BY sort_order ASC, id ASC')
      .all() as Array<Record<string, unknown>>
  ).map((a) => ({
    ...a,
    isFeatured: Boolean(a.is_featured)
  }));

  const education = db
    .prepare('SELECT * FROM education_records ORDER BY sort_order ASC, id ASC')
    .all() as Array<Record<string, unknown>>;

  const socialLinks: Array<Record<string, unknown>> = (
    db.prepare('SELECT * FROM social_links ORDER BY sort_order ASC, id ASC').all() as Array<Record<string, unknown>>
  ).map((l) => ({
    ...l,
    isVisible: Boolean(l.is_visible)
  }));

  const languages: Array<Record<string, unknown>> = (
    db.prepare('SELECT * FROM languages ORDER BY sort_order ASC').all() as Array<Record<string, unknown>>
  ).map((l) => ({
    ...l,
    isDefault: Boolean(l.is_default),
    isActive: Boolean(l.is_active)
  }));

  const translations = db
    .prepare('SELECT * FROM translations ORDER BY lang_code ASC, entity_type ASC, id ASC')
    .all() as Array<Record<string, unknown>>;

  const mediaFiles = db
    .prepare('SELECT * FROM media_files ORDER BY created_at DESC, id DESC')
    .all() as Array<Record<string, unknown>>;

  const mappedPages: Array<Record<string, unknown>> = pages.map((p) => ({
    ...p,
    isVisible: Boolean(p.is_visible),
    isFeatured: Boolean(p.is_featured)
  }));

  return {
    settings,
    pages: mappedPages,
    projects,
    skillCategories,
    skills,
    milestones,
    certifications,
    experience,
    achievements,
    education,
    socialLinks,
    languages,
    translations,
    mediaFiles
  };
}

export function getPublishedSnapshot(): { versionNum: number; publishedAt: string; snapshot: ReturnType<typeof assembleDraftState> } {
  const row = db.prepare('SELECT version_num, snapshot_json, published_at FROM published_state WHERE id = 1').get() as
    | { version_num: number; snapshot_json: string; published_at: string }
    | undefined;
  if (row) {
    try {
      return {
        versionNum: row.version_num,
        publishedAt: row.published_at,
        snapshot: JSON.parse(row.snapshot_json) as ReturnType<typeof assembleDraftState>
      };
    } catch {
      // Fallback below
    }
  }
  return {
    versionNum: 1,
    publishedAt: nowIso(),
    snapshot: assembleDraftState()
  };
}

export function publishDraftSnapshot(actorEmail: string, summary: string) {
  const snapshot = assembleDraftState();
  const snapshotJson = JSON.stringify(snapshot);
  const ts = nowIso();

  const latest = db.prepare('SELECT COALESCE(MAX(version_num), 0) AS v FROM revisions').get() as { v: number };
  const nextVer = Number(latest.v || 0) + 1;

  db.exec('BEGIN');
  try {
    db.prepare(
      'INSERT INTO revisions (version_num, summary, actor_email, snapshot_json, created_at) VALUES (?, ?, ?, ?, ?)'
    ).run(nextVer, summary || `Published update v${nextVer}`, actorEmail, snapshotJson, ts);

    db.prepare(
      `INSERT INTO published_state (id, version_num, snapshot_json, published_at, published_by)
       VALUES (1, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         version_num = excluded.version_num,
         snapshot_json = excluded.snapshot_json,
         published_at = excluded.published_at,
         published_by = excluded.published_by`
    ).run(nextVer, snapshotJson, ts, actorEmail);

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  return { versionNum: nextVer, publishedAt: ts };
}

export function restoreSnapshotToDraft(snapshot: ReturnType<typeof assembleDraftState>): void {
  const ts = nowIso();
  db.exec('BEGIN');
  try {
    if (snapshot.settings) {
      for (const [k, v] of Object.entries(snapshot.settings)) {
        setSetting(k, v);
      }
    }

    if (Array.isArray(snapshot.pages)) {
      db.exec('DELETE FROM pages');
      const ins = db.prepare(
        `INSERT INTO pages (slug, title, nav_label, sort_order, is_visible, hero_title, hero_subtitle, description, cta_label, cta_href, hero_image, is_featured, status, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      snapshot.pages.forEach((p, idx) => {
        ins.run(
          String(p.slug || `section-${idx + 1}`),
          String(p.title || ''),
          String(p.nav_label || ''),
          Number(p.sort_order ?? idx),
          p.isVisible === false || p.is_visible === 0 ? 0 : 1,
          String(p.hero_title || ''),
          String(p.hero_subtitle || ''),
          String(p.description || ''),
          String(p.cta_label || ''),
          String(p.cta_href || ''),
          String(p.hero_image || ''),
          p.isFeatured || p.is_featured === 1 ? 1 : 0,
          String(p.status || 'published'),
          ts
        );
      });
    }

    if (Array.isArray(snapshot.projects)) {
      db.exec('DELETE FROM project_images');
      db.exec('DELETE FROM projects');
      const insProj = db.prepare(
        `INSERT INTO projects (slug, title, category, short_desc, full_desc, objectives_json, features_json, challenges, solutions, outcomes, tech_stack_json, cover_image, cover_alt, github_url, live_url, status, is_featured, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      const insImg = db.prepare(
        `INSERT INTO project_images (project_id, image_url, caption, alt_text, sort_order) VALUES (?, ?, ?, ?, ?)`
      );
      snapshot.projects.forEach((proj, idx) => {
        const res = insProj.run(
          String(proj.slug || `project-${idx + 1}`),
          String(proj.title || ''),
          String(proj.category || 'Web Development'),
          String(proj.short_desc || ''),
          String(proj.full_desc || ''),
          JSON.stringify(proj.objectives || []),
          JSON.stringify(proj.features || []),
          String(proj.challenges || ''),
          String(proj.solutions || ''),
          String(proj.outcomes || ''),
          JSON.stringify(proj.techStack || []),
          String(proj.cover_image || ''),
          String(proj.cover_alt || ''),
          String(proj.github_url || ''),
          String(proj.live_url || ''),
          String(proj.status || 'published'),
          proj.isFeatured || proj.is_featured === 1 ? 1 : 0,
          Number(proj.sort_order ?? idx),
          String(proj.created_at || ts),
          ts
        );
        const newProjId = Number(res.lastInsertRowid);
        const gallery = Array.isArray(proj.gallery) ? proj.gallery : [];
        gallery.forEach((g: Record<string, unknown>, gIdx: number) => {
          insImg.run(newProjId, String(g.image_url || ''), String(g.caption || ''), String(g.alt_text || ''), gIdx);
        });
      });
    }

    if (Array.isArray(snapshot.skillCategories) && Array.isArray(snapshot.skills)) {
      db.exec('DELETE FROM skills');
      db.exec('DELETE FROM skill_categories');
      const catIdMap = new Map<number, number>();
      const insCat = db.prepare(
        `INSERT INTO skill_categories (slug, name, subtitle, icon_name, sort_order) VALUES (?, ?, ?, ?, ?)`
      );
      snapshot.skillCategories.forEach((c, idx) => {
        const r = insCat.run(
          String(c.slug || `cat-${idx + 1}`),
          String(c.name || ''),
          String(c.subtitle || ''),
          String(c.icon_name || 'code'),
          Number(c.sort_order ?? idx)
        );
        catIdMap.set(Number(c.id), Number(r.lastInsertRowid));
      });
      const firstCatId = catIdMap.values().next().value || 1;
      const insSkill = db.prepare(
        `INSERT INTO skills (category_id, name, description, level, icon_name, icon_url, image_url, is_featured, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      snapshot.skills.forEach((s, idx) => {
        const mappedCat = catIdMap.get(Number(s.category_id)) || firstCatId;
        insSkill.run(
          mappedCat,
          String(s.name || ''),
          String(s.description || ''),
          String(s.level || 'core'),
          String(s.icon_name || 'code'),
          String(s.icon_url || ''),
          String(s.image_url || ''),
          s.isFeatured || s.is_featured === 1 ? 1 : 0,
          Number(s.sort_order ?? idx),
          String(s.created_at || ts),
          ts
        );
      });
    }

    if (Array.isArray(snapshot.milestones)) {
      db.exec('DELETE FROM journey_milestones');
      const insM = db.prepare(
        `INSERT INTO journey_milestones (slug, title, subtitle, short_desc, summary, date_label, location, highlights_json, tags_json, image_url, icon_name, doc_url, accent_hex, section_href, section_label, is_featured, sort_order, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      snapshot.milestones.forEach((m, idx) => {
        insM.run(
          String(m.slug || `milestone-${idx + 1}`),
          String(m.title || ''),
          String(m.subtitle || ''),
          String(m.short_desc || ''),
          String(m.summary || ''),
          String(m.date_label || ''),
          String(m.location || ''),
          JSON.stringify(m.highlights || []),
          JSON.stringify(m.tags || []),
          String(m.image_url || ''),
          String(m.icon_name || 'layers'),
          String(m.doc_url || ''),
          String(m.accent_hex || '#ED171F'),
          String(m.section_href || '#journey'),
          String(m.section_label || 'Explore Section'),
          m.isFeatured || m.is_featured === 1 ? 1 : 0,
          Number(m.sort_order ?? idx),
          String(m.status || 'published'),
          String(m.created_at || ts),
          ts
        );
      });
    }

    if (Array.isArray(snapshot.certifications)) {
      db.exec('DELETE FROM certifications');
      const insC = db.prepare(
        `INSERT INTO certifications (name, organization, issue_date, credential_id, verify_url, media_url, description, status, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      snapshot.certifications.forEach((c, idx) => {
        insC.run(
          String(c.name || ''),
          String(c.organization || ''),
          String(c.issue_date || ''),
          String(c.credential_id || ''),
          String(c.verify_url || ''),
          String(c.media_url || ''),
          String(c.description || ''),
          String(c.status || 'published'),
          Number(c.sort_order ?? idx),
          String(c.created_at || ts),
          ts
        );
      });
    }

    if (Array.isArray(snapshot.experience)) {
      db.exec('DELETE FROM experience_entries');
      const insE = db.prepare(
        `INSERT INTO experience_entries (role, organization, date_range, location, description, responsibilities_json, image_url, link_url, status, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      snapshot.experience.forEach((e, idx) => {
        insE.run(
          String(e.role || ''),
          String(e.organization || ''),
          String(e.date_range || ''),
          String(e.location || ''),
          String(e.description || ''),
          JSON.stringify(e.responsibilities || []),
          String(e.image_url || ''),
          String(e.link_url || ''),
          String(e.status || 'published'),
          Number(e.sort_order ?? idx),
          String(e.created_at || ts),
          ts
        );
      });
    }

    if (Array.isArray(snapshot.achievements)) {
      db.exec('DELETE FROM achievements');
      const insA = db.prepare(
        `INSERT INTO achievements (title, category, issuer_or_event, date_label, description, link_url, image_url, is_featured, status, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      snapshot.achievements.forEach((a, idx) => {
        insA.run(
          String(a.title || ''),
          String(a.category || 'Academic'),
          String(a.issuer_or_event || ''),
          String(a.date_label || ''),
          String(a.description || ''),
          String(a.link_url || ''),
          String(a.image_url || ''),
          a.isFeatured || a.is_featured === 1 ? 1 : 0,
          String(a.status || 'published'),
          Number(a.sort_order ?? idx),
          String(a.created_at || ts),
          ts
        );
      });
    }

    if (Array.isArray(snapshot.education)) {
      db.exec('DELETE FROM education_records');
      const insEd = db.prepare(
        `INSERT INTO education_records (institution, degree, field_of_study, date_range, location, description, image_url, doc_url, status, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      snapshot.education.forEach((ed, idx) => {
        insEd.run(
          String(ed.institution || ''),
          String(ed.degree || ''),
          String(ed.field_of_study || ''),
          String(ed.date_range || ''),
          String(ed.location || ''),
          String(ed.description || ''),
          String(ed.image_url || ''),
          String(ed.doc_url || ''),
          String(ed.status || 'published'),
          Number(ed.sort_order ?? idx),
          String(ed.created_at || ts),
          ts
        );
      });
    }

    if (Array.isArray(snapshot.socialLinks)) {
      db.exec('DELETE FROM social_links');
      const insS = db.prepare(
        `INSERT INTO social_links (platform, label, url, icon_name, is_visible, sort_order) VALUES (?, ?, ?, ?, ?, ?)`
      );
      snapshot.socialLinks.forEach((s, idx) => {
        insS.run(
          String(s.platform || ''),
          String(s.label || ''),
          String(s.url || ''),
          String(s.icon_name || 'link'),
          s.isVisible === false || s.is_visible === 0 ? 0 : 1,
          Number(s.sort_order ?? idx)
        );
      });
    }

    if (Array.isArray(snapshot.languages)) {
      db.exec('DELETE FROM translations');
      db.exec('DELETE FROM languages');
      const insL = db.prepare(
        `INSERT INTO languages (code, name, native_name, is_default, is_active, sort_order) VALUES (?, ?, ?, ?, ?, ?)`
      );
      snapshot.languages.forEach((l, idx) => {
        insL.run(
          String(l.code || 'en'),
          String(l.name || 'English'),
          String(l.native_name || 'English'),
          l.isDefault || l.is_default === 1 ? 1 : 0,
          l.isActive === false || l.is_active === 0 ? 0 : 1,
          Number(l.sort_order ?? idx)
        );
      });
      if (Array.isArray(snapshot.translations)) {
        const insT = db.prepare(
          `INSERT INTO translations (lang_code, entity_type, entity_id, field_key, value, updated_at) VALUES (?, ?, ?, ?, ?, ?)`
        );
        snapshot.translations.forEach((t) => {
          insT.run(
            String(t.lang_code || 'en'),
            String(t.entity_type || ''),
            String(t.entity_id || ''),
            String(t.field_key || ''),
            String(t.value || ''),
            ts
          );
        });
      }
    }

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function writeAuditLog(
  actorEmail: string,
  action: string,
  entityType = '',
  entityId = '',
  details: Record<string, unknown> = {},
  ip = ''
): void {
  try {
    db.prepare(
      `INSERT INTO audit_logs (actor_email, action, entity_type, entity_id, details_json, ip, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(actorEmail, action, entityType, String(entityId), JSON.stringify(details), ip, nowIso());
  } catch {
    // Non-fatal
  }
}

export function seedInitialData(): void {
  const ts = nowIso();

  // Optional env-based initial admin bootstrap
  const envEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const envPass = process.env.ADMIN_PASSWORD || '';
  const userCount = (db.prepare('SELECT COUNT(*) AS c FROM admin_users').get() as { c: number }).c;
  if (userCount === 0 && envEmail && isValidEmail(envEmail) && envPass.length >= 8) {
    const recovery = randomRecoveryKey();
    db.prepare(
      `INSERT INTO admin_users (email, name, role, password_hash, recovery_key_hash, created_at, updated_at)
       VALUES (?, ?, 'super_admin', ?, ?, ?, ?)`
    ).run(envEmail, 'Sarthak Ambulkar', hashPassword(envPass), sha256Hex(recovery), ts, ts);
  }

  const pageCount = (db.prepare('SELECT COUNT(*) AS c FROM pages').get() as { c: number }).c;
  if (pageCount > 0) return;

  // 1. Seed Site Settings matching exact existing portfolio
  setSetting('profile', {
    fullName: 'Sarthak Ambulkar',
    initials: 'SA',
    headline: 'Building Ideas. Writing Code. Creating Impact.',
    roleRotation: [
      'B.Tech Computer Engineering Student',
      'Web Developer & UI/UX Designer',
      'AI/ML & Prompt Engineering Explorer',
      'Cybersecurity & Vibe Coding Builder'
    ],
    educationSummary: 'B.Tech Computer Engineering Student · PVPIT Pune',
    college: 'PVPIT Pune',
    professionalIdentity: [
      'Aspiring Software Developer',
      'Problem Solver',
      'Critical Thinker',
      'Creative Technologist',
      'Web Developer',
      'AI/ML Enthusiast',
      'Prompt Engineer',
      'UI/UX Designer',
      'Aspiring Cybersecurity Professional'
    ],
    heroIntro:
      "I'm a Computer Engineering student exploring web development, AI/ML and cybersecurity — turning ideas into useful digital experiences.",
    aboutTitle: 'About Me',
    aboutQuote: '"Curious Mind. Creative Builder. Lifelong Learner."',
    aboutBioPrimary:
      "I'm Sarthak Ambulkar, a B.Tech Computer Engineering student passionate about technology, problem-solving and building innovative digital experiences.",
    aboutBioSecondary:
      'I enjoy exploring new technologies, experimenting with AI tools, learning programming and transforming creative ideas into real projects.',
    aboutHandwriting: 'Learn • Build • Explore',
    interests: [
      'Web Development',
      'AI / ML',
      'Cybersecurity',
      'Prompt Engineering',
      'UI / UX Design',
      'Vibe Coding'
    ],
    heroImage: '/assets/aistudio/portrait-original_96764310.jpg',
    heroImageAlt:
      'Sarthak Ambulkar seated at a laptop wearing a black hoodie with crimson code symbols, alongside Python, Java, and Web Development books and a coffee mug',
    polaroidImage: '/assets/aistudio/portrait-original_96764310.jpg',
    polaroidCaption: 'Sarthak Ambulkar',
    heroSticker: 'Dream. Develop. Innovate.',
    languagesMetricCount: 4,
    focusAreasMetricCount: 6,
    pillars: [
      {
        index: '01',
        title: 'Explorer',
        description: 'Always curious — diving into web technologies, AI/ML workflows, and security fundamentals.'
      },
      {
        index: '02',
        title: 'Builder',
        description: 'Turning ideas into projects — crafting clean, interactive, and useful software.'
      },
      {
        index: '03',
        title: 'Innovator',
        description: 'Learning and experimenting with technology — blending UI/UX design with vibe coding.'
      }
    ]
  });

  setSetting('contact', {
    heading: "Let's build something useful.",
    subtitle:
      "Have an interesting idea, project or opportunity? Let's connect and create something meaningful together.",
    email: 'sarthakambulkar09@gmail.com',
    resumeUrl: '',
    contactFormEnabled: true,
    formNote: 'Validates message fields and prepares a clean direct mail draft.'
  });

  setSetting('typography', {
    preset: 'Editorial Kinetic',
    headingFont: 'Oswald',
    bodyFont: 'Plus Jakarta Sans',
    handFont: 'Caveat',
    baseFontSizePx: 16,
    headingWeight: 700,
    bodyWeight: 400,
    letterSpacingEm: 0.02,
    lineHeight: 1.65,
    textAlign: 'left',
    headingColor: '#151515',
    bodyColor: '#3A3A3A',
    accentColor: '#ED171F',
    mobileScale: 0.94,
    customFonts: []
  });

  setSetting('appearance', {
    lightBg: '#F5F5F5',
    darkBg: '#08090C',
    charcoalSurface: '#17191E',
    graphiteBorder: '#555B64',
    crimsonPrimary: '#DC263B',
    arcticText: '#F5F7FA',
    cardRadiusPx: 14,
    shadowStrength: 1.0,
    glowIntensity: 1.0,
    buttonStyle: 'solid',
    sectionSpacingPx: 84,
    navBlur: true,
    showLanguageSwitcher: true
  });

  setSetting('animations', {
    loaderEnabled: true,
    scrollReveal: true,
    cardTilt: true,
    scrambleText: true,
    particleField: true,
    spatialZoom: true,
    stardustTrail: true,
    journeyAutoTour: true,
    journeyAudioCues: true,
    characterMotion: true,
    animationSpeed: 1.0,
    parallaxIntensity: 1.0,
    glowIntensity: 1.0
  });

  setSetting('seo', {
    siteTitle: 'Sarthak Ambulkar — Developer Portfolio',
    metaDescription:
      'Personal developer portfolio of Sarthak Ambulkar, B.Tech Computer Engineering student exploring Web Development, AI/ML, Cybersecurity, Prompt Engineering, UI/UX Design, and Vibe Coding.',
    ogTitle: 'Sarthak Ambulkar — Developer Portfolio',
    ogDescription:
      'Personal developer portfolio of Sarthak Ambulkar, B.Tech Computer Engineering student exploring Web Development, AI/ML, Cybersecurity, Prompt Engineering, UI/UX Design, and Vibe Coding.',
    ogImage: '/assets/aistudio/portrait-original_96764310.jpg',
    canonicalUrl: '',
    robotsIndex: true
  });

  setSetting('navigation', {
    ctaLabel: "Let's Connect",
    ctaHref: '#contact',
    footerTagline: 'CODE • CREATE • MAKE AN IMPACT.',
    items: [
      { id: 'home', label: 'Home', href: '#home', visible: true, order: 0 },
      { id: 'about', label: 'About', href: '#about', visible: true, order: 1 },
      { id: 'projects', label: 'Projects', href: '#projects', visible: true, order: 2 },
      { id: 'skills', label: 'Skills', href: '#skills', visible: true, order: 3 },
      { id: 'journey', label: 'Journey', href: '#journey', visible: true, order: 4 },
      { id: 'contact', label: 'Contact', href: '#contact', visible: true, order: 5 }
    ]
  });

  setSetting('admin_access', {
    saHoldDurationMs: 5000,
    keyboardShortcutEnabled: true,
    keyboardShortcut: 'Ctrl+Shift+A',
    directUrlPath: '/admin',
    sessionTimeoutHours: 24
  });

  // 2. Seed all 10 Portfolio Pages / Sections
  const pagesSeed = [
    ['home', 'Home Hero', 'Home', 0, 1, 'Building Ideas. Writing Code. Creating Impact.', 'Design • Develop • Innovate', "I'm a Computer Engineering student exploring web development, AI/ML and cybersecurity — turning ideas into useful digital experiences.", 'Explore My Work', '#projects', '/assets/aistudio/portrait-original_96764310.jpg', 1],
    ['about', 'About Me', 'About', 1, 1, 'About Me', '"Curious Mind. Creative Builder. Lifelong Learner."', "I'm Sarthak Ambulkar, a B.Tech Computer Engineering student passionate about technology, problem-solving and building innovative digital experiences.", 'Learn More', '#projects', '/assets/aistudio/portrait-original_96764310.jpg', 1],
    ['pillars', 'Engineering Mindset Pillars', 'Mindset', 2, 1, 'Explorer · Builder · Innovator', 'Learn • Build • Explore', 'Quick journey highlights and foundational engineering mindset pillars inside the About showcase.', '', '#about', '', 0],
    ['projects', 'Featured Projects', 'Projects', 3, 1, 'Featured Projects', 'Project Archive', "A collection of ideas, experiments and things I've built.", 'Live Demo', '#projects', '/assets/project-portfolio.svg', 1],
    ['skills', 'Technical Skills', 'Skills', 4, 1, 'Tools in my Toolbox.', 'Technical Stack', 'Programming languages, web technologies, core computer science foundations, and emerging specializations.', '', '#skills', '', 1],
    ['journey', '3D Developer Journey', 'Journey', 5, 1, 'My Journey So Far.', 'Interactive 3D Path', 'Drag to orbit, slide or swipe sideways to side-scroll, pinch or use +/- to zoom, or click any 3D platform.', 'Explore Milestones', '#journey', '', 1],
    ['experience', 'Experience & Practice', 'Experience', 6, 0, 'Experience', 'Hands-On Building', 'Project-driven web engineering, AI study workflows, and structured problem solving across coursework and personal builds.', '', '#journey', '', 0],
    ['achievements', 'Achievements', 'Achievements', 7, 0, 'Achievements', 'Engineering Milestones', 'Consistent self-directed progress across core Computer Science, web development, and AI exploration.', '', '#journey', '', 0],
    ['certifications', 'Certifications & Education', 'Certifications', 8, 0, 'Certifications & Education', 'Study & Focus Tracks', 'B.Tech Computer Engineering at PVPIT Pune alongside structured self-learning tracks.', '', '#journey', '', 0],
    ['contact', 'Contact & Social Links', 'Contact', 9, 1, "Let's build something useful.", 'Get In Touch', "Have an interesting idea, project or opportunity? Let's connect and create something meaningful together.", 'Send Message', '#contact', '', 1]
  ] as const;

  const insPage = db.prepare(
    `INSERT INTO pages (slug, title, nav_label, sort_order, is_visible, hero_title, hero_subtitle, description, cta_label, cta_href, hero_image, is_featured, status, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?)`
  );
  for (const row of pagesSeed) {
    insPage.run(...row, ts);
  }

  // 3. Seed Projects
  const projectsSeed = [
    {
      slug: 'family-tree',
      title: 'Family Tree Showcase',
      category: 'Web Development',
      shortDesc: 'A digital family tree website designed to organize family branches, preserve family history and connect generations.',
      fullDesc: 'A structured web showcase created to map generational branches cleanly, preserve heritage notes, and let family members inspect parent-child lineages with responsive clarity.',
      objectives: ['Organize multi-generational family records cleanly', 'Preserve family stories and member relationships', 'Deliver fast responsive navigation without heavy frameworks'],
      features: ['Structured multi-generational branch hierarchy', 'Interactive generation inspection tabs', 'Clean semantic HTML5 & CSS Grid layout'],
      challenges: 'Keeping multi-generational branches easy to read on both narrow mobile screens and wide desktop layouts.',
      solutions: 'Designed modular member cards and generation-based progressive tabs using clean CSS layout and Vanilla JS.',
      outcomes: 'Delivered a clear, fast, accessible family history showcase built from first principles.',
      techStack: ['HTML', 'CSS', 'JavaScript'],
      coverImage: '/assets/project-family-tree.svg',
      coverAlt: 'Diagram illustration of the Family Tree Showcase generation map interface',
      githubUrl: 'https://github.com/sarthakambulkar09-glitch',
      liveUrl: '',
      isFeatured: 1
    },
    {
      slug: 'ai-buddy',
      title: 'AI Study Buddy',
      category: 'AI & Machine Learning',
      shortDesc: 'An AI-powered learning companion concept designed to support students through intelligent learning assistance.',
      fullDesc: 'An AI-assisted study workflow concept aimed at breaking dense Computer Engineering subjects into active-recall quizzes, clear conceptual breakdowns, and structured revision sprints.',
      objectives: ['Simplify dense Computer Science subjects for students', 'Apply structured prompt engineering for active recall', 'Explore Python-backed ML study workflow patterns'],
      features: ['Concept Breakdown mode for OS & DSA topics', 'Active Recall quiz prompt generator', '25-minute focused revision sprint planner'],
      challenges: 'Balancing concise topic explanations with effective self-testing prompts rather than passive reading.',
      solutions: 'Combined prompt-structured concept summaries with interactive active-recall question workflows.',
      outcomes: 'Established practical hands-on experience designing human-centered AI learning workflows.',
      techStack: ['Python', 'Machine Learning', 'AI'],
      coverImage: '/assets/project-ai-buddy.svg',
      coverAlt: 'Illustration of the AI Study Buddy learning companion with study cards and an open book',
      githubUrl: 'https://github.com/sarthakambulkar09-glitch',
      liveUrl: '',
      isFeatured: 1
    },
    {
      slug: 'portfolio',
      title: 'Personal Developer Portfolio',
      category: 'Creative Frontend & 3D',
      shortDesc: 'A creative portfolio website showcasing my technical skills, projects, interests and developer journey.',
      fullDesc: 'An interactive developer portfolio pairing editorial ruled-paper aesthetics and dark crimson 3D WebGL storytelling across a 3D identity loader, 3D staircase journey, and modular CMS backend.',
      objectives: ['Present personal background, skills, and projects clearly', 'Combine tactile editorial design with interactive 3D WebGL experiences', 'Maintain clean performance, responsiveness, and reduced-motion support'],
      features: ['6-scene 3D identity & kinetic typography loader', 'Interactive 3D ascending staircase milestone journey', 'Skill filter toolbox, live timeline card, and dynamic CMS'],
      challenges: 'Integrating rich Three.js 3D scenes without slowing down initial load or breaking accessibility.',
      solutions: 'Implemented WebGL software detection, geometry/texture disposal, modular ES scripts, and accessible keyboard/reduced-motion fallbacks.',
      outcomes: 'Created an extensible, CMS-backed personal engineering showcase.',
      techStack: ['HTML', 'CSS', 'JavaScript'],
      coverImage: '/assets/project-portfolio.svg',
      coverAlt: 'Illustration of the Personal Developer Portfolio layout inside a desktop monitor with a sticky note',
      githubUrl: 'https://github.com/sarthakambulkar09-glitch',
      liveUrl: '#home',
      isFeatured: 1
    }
  ];

  const insProject = db.prepare(
    `INSERT INTO projects (slug, title, category, short_desc, full_desc, objectives_json, features_json, challenges, solutions, outcomes, tech_stack_json, cover_image, cover_alt, github_url, live_url, status, is_featured, sort_order, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, ?, ?)`
  );
  projectsSeed.forEach((p, idx) => {
    insProject.run(
      p.slug,
      p.title,
      p.category,
      p.shortDesc,
      p.fullDesc,
      JSON.stringify(p.objectives),
      JSON.stringify(p.features),
      p.challenges,
      p.solutions,
      p.outcomes,
      JSON.stringify(p.techStack),
      p.coverImage,
      p.coverAlt,
      p.githubUrl,
      p.liveUrl,
      p.isFeatured,
      idx,
      ts,
      ts
    );
  });

  // 4. Seed Skill Categories & Skills
  const catSeeds = [
    ['programming', 'Programming', 'Compiled & general-purpose languages', 'code', 0],
    ['web-development', 'Web Development', 'Semantic markup, styling & interactivity', 'globe', 1],
    ['core-cs', 'Core Computer Science', 'B.Tech engineering foundations', 'cpu', 2],
    ['specializations', 'Interests & Specializations', 'AI workflows, security & product craft', 'sparkles', 3]
  ] as const;

  const catIds = new Map<string, number>();
  const insCat = db.prepare('INSERT INTO skill_categories (slug, name, subtitle, icon_name, sort_order) VALUES (?, ?, ?, ?, ?)');
  for (const [slug, name, subtitle, icon, order] of catSeeds) {
    const r = insCat.run(slug, name, subtitle, icon, order);
    catIds.set(slug, Number(r.lastInsertRowid));
  }

  const skillSeeds = [
    ['programming', 'C', 'Procedural programming fundamentals and memory concepts', 'core', 'code', 1],
    ['programming', 'C++', 'Object-oriented programming and competitive problem solving', 'core', 'code', 1],
    ['programming', 'Python', 'Scripting, automation, and AI/ML exploration', 'core', 'terminal', 1],
    ['programming', 'Java', 'Object-oriented software architecture and core fundamentals', 'core', 'coffee', 1],
    ['web-development', 'HTML', 'Semantic markup and accessible document structure', 'core', 'layout', 1],
    ['web-development', 'CSS', 'Responsive grid/flexbox layouts, tokens, and editorial styling', 'core', 'palette', 1],
    ['web-development', 'JavaScript', 'Interactive DOM engineering and modular client logic', 'core', 'zap', 1],
    ['web-development', 'Responsive Design', 'Desktop, tablet, and mobile adaptive layouts', 'core', 'monitor', 0],
    ['core-cs', 'Data Structures & Algorithms', 'Algorithmic thinking and core data organization', 'core', 'git-branch', 1],
    ['core-cs', 'Operating Systems', 'Processes, scheduling, memory management, and concurrency', 'core', 'cpu', 0],
    ['core-cs', 'Computer Networks', 'Protocols, routing, layered architecture, and security basics', 'learning', 'network', 0],
    ['specializations', 'AI / ML', 'Exploring machine learning workflows and intelligent tools', 'learning', 'brain', 1],
    ['specializations', 'Prompt Engineering', 'Designing structured, reliable AI prompt systems', 'core', 'terminal', 1],
    ['specializations', 'Vibe Coding', 'Rapid AI-assisted software prototyping and iteration', 'core', 'wand', 0],
    ['specializations', 'Cybersecurity', 'Exploring threat awareness and defensive security basics', 'learning', 'shield', 1],
    ['specializations', 'Ethical Hacking Fundamentals', 'Learning ethical security testing concepts responsibly', 'learning', 'lock', 0],
    ['specializations', 'UI/UX Design', 'User-centered interface design and interactive clarity', 'core', 'figma', 1]
  ] as const;

  const insSkill = db.prepare(
    `INSERT INTO skills (category_id, name, description, level, icon_name, icon_url, image_url, is_featured, sort_order, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, '', '', ?, ?, ?, ?)`
  );
  skillSeeds.forEach(([catSlug, name, desc, level, icon, feat], idx) => {
    insSkill.run(catIds.get(catSlug) || 1, name, desc, level, icon, feat, idx, ts, ts);
  });

  // 5. Seed 7 Existing 3D Staircase Milestones
  const milestoneSeeds = [
    {
      slug: 'about',
      title: 'About Me',
      subtitle: 'B.Tech Computer Engineering',
      shortDesc: 'Curious Mind. Creative Builder. Lifelong Learner.',
      summary: "I'm Sarthak Ambulkar, a B.Tech Computer Engineering student passionate about technology, problem-solving, and building innovative digital experiences.",
      dateLabel: 'Foundation',
      location: 'PVPIT Pune',
      highlights: [
        'Exploring web development, AI/ML workflows, and cybersecurity fundamentals.',
        'Blending creative notebook aesthetics, UI/UX design, and clean engineering.',
        'Core motto: Learn • Build • Explore — turning creative ideas into real software.'
      ],
      tags: ['4 Languages', '3 Featured Projects', '6 Focus Areas'],
      accentHex: '#ED171F',
      sectionHref: '#about',
      sectionLabel: 'Go to About Me',
      iconName: 'user',
      isFeatured: 1
    },
    {
      slug: 'skills',
      title: 'Technical Skills',
      subtitle: 'Tools in My Toolbox',
      shortDesc: 'Languages, Web Craft & Core CS Foundations',
      summary: 'Building a balanced foundation across compiled & scripting languages, responsive frontend craft, Core Computer Science, and emerging AI & security specializations.',
      dateLabel: 'Core Stack',
      location: 'PVPIT Pune',
      highlights: [
        'Programming: C, C++, Python, and Java.',
        'Web Development: Semantic HTML5, CSS3, Vanilla JavaScript, and Responsive Design.',
        'Core CS & Specializations: Data Structures & Algorithms, Operating Systems, Computer Networks, AI/ML, Prompt Engineering, Vibe Coding, Cybersecurity & UI/UX Design.'
      ],
      tags: ['C / C++ / Python / Java', 'HTML / CSS / JS', 'DSA • OS • Networks'],
      accentHex: '#B8C4D1',
      sectionHref: '#skills',
      sectionLabel: 'Explore All Skills',
      iconName: 'code',
      isFeatured: 1
    },
    {
      slug: 'projects',
      title: 'Projects',
      subtitle: 'Featured Creative Builds',
      shortDesc: 'Ideas Turned Into Interactive Products',
      summary: 'Hands-on builds combining structured web architecture, AI-powered learning concepts, and responsive design systems.',
      dateLabel: 'Active Builds',
      location: 'GitHub',
      highlights: [
        'Family Tree Showcase (HTML, CSS, JS) — Multi-generational lineage explorer preserving family history.',
        'AI Study Buddy (Python, Machine Learning, AI) — Intelligent learning companion concept for active recall and revision.',
        'Personal Developer Portfolio (HTML, CSS, JS) — Editorial grid-paper aesthetic + interactive 3D journey.'
      ],
      tags: ['Family Tree Showcase', 'AI Study Buddy', 'Developer Portfolio'],
      accentHex: '#ED171F',
      sectionHref: '#projects',
      sectionLabel: 'View Featured Projects',
      iconName: 'folder',
      isFeatured: 1
    },
    {
      slug: 'experience',
      title: 'Experience',
      subtitle: 'Hands-On Building',
      shortDesc: 'Project-Driven Engineering & UI/UX Practice',
      summary: 'Gaining practical engineering fluency through independent builds, Computer Engineering coursework, rapid AI-assisted prototyping, and frontend craft.',
      dateLabel: 'Ongoing',
      location: 'Pune, India',
      highlights: [
        'Architected responsive web interfaces from scratch using semantic HTML5, modular CSS3, and Vanilla JavaScript.',
        'Prototyped AI study workflows pairing Python concepts with structured Prompt Engineering and Vibe Coding.',
        'Practiced structured and object-oriented problem solving across C, C++, Java, and Python.'
      ],
      tags: ['Frontend Craft', 'AI Prototyping', 'OOP & Problem Solving'],
      accentHex: '#ED171F',
      sectionHref: '#projects',
      sectionLabel: 'See Built Work',
      iconName: 'briefcase',
      isFeatured: 0
    },
    {
      slug: 'achievements',
      title: 'Achievements',
      subtitle: 'Engineering Milestones',
      shortDesc: 'Consistent Growth Across Core Domains',
      summary: 'Key personal milestones achieved while progressing through B.Tech Computer Engineering and independent software exploration.',
      dateLabel: '2024 – Present',
      location: 'PVPIT Pune',
      highlights: [
        'Developed fluency across 4 core programming languages (C, C++, Python, Java) alongside modern web fundamentals.',
        'Designed and shipped 3 distinct portfolio & interactive web/AI concept builds.',
        'Maintained continuous self-directed momentum across 6 engineering focus areas: Web Dev, AI/ML, Cybersecurity, Prompt Engineering, UI/UX, and Vibe Coding.'
      ],
      tags: ['4 Core Languages', '3 Shipped Concepts', '6 Technical Tracks'],
      accentHex: '#B8C4D1',
      sectionHref: '#about',
      sectionLabel: 'View Developer Overview',
      iconName: 'award',
      isFeatured: 0
    },
    {
      slug: 'certificates',
      title: 'Certificates',
      subtitle: 'Study & Focus Tracks',
      shortDesc: 'Structured CS & Emerging Tech Readiness',
      summary: 'Focused academic foundations and continuous self-learning tracks across Computer Engineering, intelligent systems, and security awareness.',
      dateLabel: 'Learning Tracks',
      location: 'PVPIT Pune',
      highlights: [
        'B.Tech Computer Engineering Foundation: Data Structures & Algorithms, Operating Systems, and Computer Networks.',
        'AI & Prompt Workflows Track: Applied Machine Learning exploration, Prompt Engineering patterns, and Vibe Coding.',
        'Security Awareness Track: Cybersecurity principles and Ethical Hacking Fundamentals.'
      ],
      tags: ['B.Tech CSE Track', 'AI/ML & Prompting', 'Cybersecurity Track'],
      accentHex: '#ED171F',
      sectionHref: '#skills',
      sectionLabel: 'Inspect Skill Tracks',
      iconName: 'certificate',
      isFeatured: 0
    },
    {
      slug: 'contact',
      title: 'Contact',
      subtitle: "Let's Connect & Build",
      shortDesc: 'Open for Collaborations & Opportunities',
      summary: "Have an interesting idea, project, or collaboration? Let's connect and build something meaningful together.",
      dateLabel: 'Available',
      location: 'Pune, India',
      highlights: [
        'Direct Email: sarthakambulkar09@gmail.com',
        'GitHub: github.com/sarthakambulkar09-glitch',
        'LinkedIn: linkedin.com/in/sarthak-ambulkar-935384432'
      ],
      tags: ['Email', 'GitHub', 'LinkedIn'],
      accentHex: '#ED171F',
      sectionHref: '#contact',
      sectionLabel: 'Send a Message',
      iconName: 'mail',
      isFeatured: 1
    }
  ];

  const insM = db.prepare(
    `INSERT INTO journey_milestones (slug, title, subtitle, short_desc, summary, date_label, location, highlights_json, tags_json, image_url, icon_name, doc_url, accent_hex, section_href, section_label, is_featured, sort_order, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, '', ?, '', ?, ?, ?, ?, ?, 'published', ?, ?)`
  );
  milestoneSeeds.forEach((m, idx) => {
    insM.run(
      m.slug,
      m.title,
      m.subtitle,
      m.shortDesc,
      m.summary,
      m.dateLabel,
      m.location,
      JSON.stringify(m.highlights),
      JSON.stringify(m.tags),
      m.iconName,
      m.accentHex,
      m.sectionHref,
      m.sectionLabel,
      m.isFeatured,
      idx,
      ts,
      ts
    );
  });

  // 6. Seed Education, Experience, Achievements, Certifications (strictly factual from existing portfolio)
  db.prepare(
    `INSERT INTO education_records (institution, degree, field_of_study, date_range, location, description, status, sort_order, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, 'published', 0, ?, ?)`
  ).run(
    'PVPIT Pune (Padmabhooshan Vasantdada Patil Institute of Technology)',
    'B.Tech (Bachelor of Technology)',
    'Computer Engineering',
    'Ongoing',
    'Pune, Maharashtra, India',
    'Focused on Data Structures & Algorithms, Operating Systems, Computer Networks, software development, AI/ML exploration, and cybersecurity fundamentals.',
    ts,
    ts
  );

  db.prepare(
    `INSERT INTO experience_entries (role, organization, date_range, location, description, responsibilities_json, link_url, status, sort_order, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'published', 0, ?, ?)`
  ).run(
    'Independent Developer & Creative Technologist',
    'Personal Engineering & Academic Projects',
    'Ongoing',
    'Pune, India',
    'Building full-stack web interfaces, interactive 3D experiences, and AI-assisted study workflows alongside B.Tech Computer Engineering coursework.',
    JSON.stringify([
      'Architected semantic HTML5, modular CSS3, and interactive JavaScript applications from scratch',
      'Prototyped AI learning concepts pairing Python with structured prompt engineering',
      'Applied Data Structures & Algorithms across C, C++, Python, and Java'
    ]),
    'https://github.com/sarthakambulkar09-glitch',
    ts,
    ts
  );

  db.prepare(
    `INSERT INTO achievements (title, category, issuer_or_event, date_label, description, is_featured, status, sort_order, created_at, updated_at)
     VALUES (?, 'Technical Milestone', ?, ?, ?, 1, 'published', 0, ?, ?)`
  ).run(
    'Multi-Domain Engineering Showcase',
    'Independent Portfolio & Coursework',
    'Ongoing',
    'Built interactive web & AI concept projects including Family Tree Showcase, AI Study Buddy, and an interactive 3D WebGL Developer Portfolio.',
    ts,
    ts
  );

  db.prepare(
    `INSERT INTO certifications (name, organization, issue_date, credential_id, verify_url, description, status, sort_order, created_at, updated_at)
     VALUES (?, ?, ?, '', '', ?, 'published', 0, ?, ?)`
  ).run(
    'Computer Science & Emerging Tech Study Tracks',
    'B.Tech Computer Engineering · Self-Directed Learning',
    'Ongoing',
    'Structured study across Data Structures & Algorithms, Operating Systems, Computer Networks, AI/ML workflows, Prompt Engineering, and Ethical Hacking Fundamentals.',
    ts,
    ts
  );

  // 7. Social Links
  const socials = [
    ['GitHub', 'GitHub', 'https://github.com/sarthakambulkar09-glitch', 'github', 1, 0],
    ['LinkedIn', 'LinkedIn', 'https://www.linkedin.com/in/sarthak-ambulkar-935384432', 'linkedin', 1, 1],
    ['YouTube', 'YouTube', 'https://www.youtube.com', 'youtube', 1, 2],
    ['Email', 'Email', 'mailto:sarthakambulkar09@gmail.com', 'mail', 1, 3]
  ] as const;
  const insSoc = db.prepare(
    'INSERT INTO social_links (platform, label, url, icon_name, is_visible, sort_order) VALUES (?, ?, ?, ?, ?, ?)'
  );
  for (const row of socials) {
    insSoc.run(...row);
  }

  // 8. Languages
  db.prepare(
    `INSERT INTO languages (code, name, native_name, is_default, is_active, sort_order) VALUES ('en', 'English', 'English', 1, 1, 0)`
  ).run();

  // 9. Existing Media Library Assets
  const existingMedia = [
    ['portrait-original_96764310.jpg', 'portrait-original_96764310.jpg', '/assets/aistudio/portrait-original_96764310.jpg', 'image/jpeg', 0, 'profile', 'Portrait of Sarthak Ambulkar in developer workspace'],
    ['project-family-tree.svg', 'project-family-tree.svg', '/assets/project-family-tree.svg', 'image/svg+xml', 4711, 'projects', 'Family Tree Showcase diagram illustration'],
    ['project-ai-buddy.svg', 'project-ai-buddy.svg', '/assets/project-ai-buddy.svg', 'image/svg+xml', 3306, 'projects', 'AI Study Buddy learning companion illustration'],
    ['project-portfolio.svg', 'project-portfolio.svg', '/assets/project-portfolio.svg', 'image/svg+xml', 2544, 'projects', 'Personal Developer Portfolio monitor illustration']
  ] as const;
  const insMedia = db.prepare(
    `INSERT INTO media_files (filename, original_name, url, mime_type, size_bytes, folder, alt_text, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const [fn, orig, url, mime, bytes, folder, alt] of existingMedia) {
    insMedia.run(fn, orig, url, mime, bytes, folder, alt, ts, ts);
  }

  // 10. Publish initial snapshot & create Revision #1
  publishDraftSnapshot('system', 'Initial published portfolio state');
}

initSchema();
seedInitialData();
