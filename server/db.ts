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
      icon_url TEXT NOT NULL DEFAULT '',
      galaxy_theme TEXT NOT NULL DEFAULT 'programming',
      accent_hex TEXT NOT NULL DEFAULT '#DC263B',
      orbit_radius REAL NOT NULL DEFAULT 10.5,
      orbit_angle REAL NOT NULL DEFAULT 0,
      connections_json TEXT NOT NULL DEFAULT '[]',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL REFERENCES skill_categories(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      level TEXT NOT NULL DEFAULT 'core',
      learning_status TEXT NOT NULL DEFAULT 'Practicing',
      proficiency TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'published',
      icon_name TEXT NOT NULL DEFAULT 'code',
      icon_url TEXT NOT NULL DEFAULT '',
      icon_fit TEXT NOT NULL DEFAULT 'contain',
      icon_position TEXT NOT NULL DEFAULT 'center',
      image_url TEXT NOT NULL DEFAULT '',
      planet_size REAL NOT NULL DEFAULT 1.0,
      orbit_radius REAL NOT NULL DEFAULT 3.2,
      orbit_angle REAL NOT NULL DEFAULT 0,
      glow_intensity REAL NOT NULL DEFAULT 1.0,
      related_skills_json TEXT NOT NULL DEFAULT '[]',
      project_examples_json TEXT NOT NULL DEFAULT '[]',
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
      width INTEGER NOT NULL DEFAULT 0,
      height INTEGER NOT NULL DEFAULT 0,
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

    CREATE TABLE IF NOT EXISTS deploy_runs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      run_uid TEXT NOT NULL UNIQUE,
      target TEXT NOT NULL DEFAULT 'production',
      summary TEXT NOT NULL DEFAULT '',
      published_version INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'running',
      publish_before_build INTEGER NOT NULL DEFAULT 1,
      typecheck_enabled INTEGER NOT NULL DEFAULT 1,
      duration_ms INTEGER NOT NULL DEFAULT 0,
      bundle_count INTEGER NOT NULL DEFAULT 0,
      bundle_bytes INTEGER NOT NULL DEFAULT 0,
      log_output TEXT NOT NULL DEFAULT '',
      error_message TEXT NOT NULL DEFAULT '',
      actor_email TEXT NOT NULL DEFAULT 'system',
      started_at TEXT NOT NULL,
      finished_at TEXT
    );
  `);

  const catCols = db.prepare('PRAGMA table_info(skill_categories)').all() as Array<{ name: string }>;
  const hadGalaxyTheme = catCols.some((col) => col.name === 'galaxy_theme');
  if (!catCols.some((col) => col.name === 'icon_url')) {
    db.exec("ALTER TABLE skill_categories ADD COLUMN icon_url TEXT NOT NULL DEFAULT ''");
  }
  if (!hadGalaxyTheme) {
    db.exec("ALTER TABLE skill_categories ADD COLUMN galaxy_theme TEXT NOT NULL DEFAULT 'programming'");
  }
  if (!catCols.some((col) => col.name === 'accent_hex')) {
    db.exec("ALTER TABLE skill_categories ADD COLUMN accent_hex TEXT NOT NULL DEFAULT '#DC263B'");
  }
  if (!catCols.some((col) => col.name === 'orbit_radius')) {
    db.exec('ALTER TABLE skill_categories ADD COLUMN orbit_radius REAL NOT NULL DEFAULT 10.5');
  }
  if (!catCols.some((col) => col.name === 'orbit_angle')) {
    db.exec('ALTER TABLE skill_categories ADD COLUMN orbit_angle REAL NOT NULL DEFAULT 0');
  }
  if (!catCols.some((col) => col.name === 'connections_json')) {
    db.exec("ALTER TABLE skill_categories ADD COLUMN connections_json TEXT NOT NULL DEFAULT '[]'");
  }

  const skillCols = db.prepare('PRAGMA table_info(skills)').all() as Array<{ name: string }>;
  if (!skillCols.some((col) => col.name === 'proficiency')) {
    db.exec("ALTER TABLE skills ADD COLUMN proficiency TEXT NOT NULL DEFAULT ''");
  }
  if (!skillCols.some((col) => col.name === 'status')) {
    db.exec("ALTER TABLE skills ADD COLUMN status TEXT NOT NULL DEFAULT 'published'");
  }
  if (!skillCols.some((col) => col.name === 'icon_fit')) {
    db.exec("ALTER TABLE skills ADD COLUMN icon_fit TEXT NOT NULL DEFAULT 'contain'");
  }
  if (!skillCols.some((col) => col.name === 'icon_position')) {
    db.exec("ALTER TABLE skills ADD COLUMN icon_position TEXT NOT NULL DEFAULT 'center'");
  }
  if (!skillCols.some((col) => col.name === 'learning_status')) {
    db.exec("ALTER TABLE skills ADD COLUMN learning_status TEXT NOT NULL DEFAULT 'Practicing'");
  }
  if (!skillCols.some((col) => col.name === 'planet_size')) {
    db.exec('ALTER TABLE skills ADD COLUMN planet_size REAL NOT NULL DEFAULT 1.0');
  }
  if (!skillCols.some((col) => col.name === 'orbit_radius')) {
    db.exec('ALTER TABLE skills ADD COLUMN orbit_radius REAL NOT NULL DEFAULT 3.2');
  }
  if (!skillCols.some((col) => col.name === 'orbit_angle')) {
    db.exec('ALTER TABLE skills ADD COLUMN orbit_angle REAL NOT NULL DEFAULT 0');
  }
  if (!skillCols.some((col) => col.name === 'glow_intensity')) {
    db.exec('ALTER TABLE skills ADD COLUMN glow_intensity REAL NOT NULL DEFAULT 1.0');
  }
  if (!skillCols.some((col) => col.name === 'related_skills_json')) {
    db.exec("ALTER TABLE skills ADD COLUMN related_skills_json TEXT NOT NULL DEFAULT '[]'");
  }
  if (!skillCols.some((col) => col.name === 'project_examples_json')) {
    db.exec("ALTER TABLE skills ADD COLUMN project_examples_json TEXT NOT NULL DEFAULT '[]'");
  }

  if (!hadGalaxyTheme) {
    upgradeExistingDbTo6Galaxies();
  }
  upgradeConstellationAccentPalette();

  const mediaCols = db.prepare('PRAGMA table_info(media_files)').all() as Array<{ name: string }>;
  if (!mediaCols.some((col) => col.name === 'width')) {
    db.exec('ALTER TABLE media_files ADD COLUMN width INTEGER NOT NULL DEFAULT 0');
  }
  if (!mediaCols.some((col) => col.name === 'height')) {
    db.exec('ALTER TABLE media_files ADD COLUMN height INTEGER NOT NULL DEFAULT 0');
  }
}

const DEFAULT_SKILLS_UNIVERSE_CONFIG = {
  starsEnabled: true,
  orbitalRingsEnabled: true,
  bloomEnabled: true,
  connectionsEnabled: true,
  radarGridEnabled: true,
  particleBurstsEnabled: true,
  autoRotate: true,
  orbitSpeed: 1.0
};

function upgradeExistingDbTo6Galaxies(): void {
  const existingCats = db.prepare('SELECT * FROM skill_categories ORDER BY sort_order ASC, id ASC').all() as Array<Record<string, unknown>>;
  if (existingCats.length === 0) return;

  const ts = nowIso();
  const findCat = (slug: string) => existingCats.find((c) => String(c.slug) === slug);

  // Merge/upgrade legacy 4-category schema into 6 connected galaxies preserving user-uploaded icons
  if (findCat('programming') || findCat('specializations')) {
    const updCat = db.prepare(
      `UPDATE skill_categories SET slug = ?, name = ?, subtitle = ?, icon_name = ?, galaxy_theme = ?, accent_hex = ?, orbit_radius = ?, orbit_angle = ?, connections_json = ?, sort_order = ? WHERE id = ?`
    );
    const insCat = db.prepare(
      `INSERT INTO skill_categories (slug, name, subtitle, icon_name, icon_url, galaxy_theme, accent_hex, orbit_radius, orbit_angle, connections_json, sort_order) VALUES (?, ?, ?, ?, '', ?, ?, ?, ?, ?, ?)`
    );

    const prog = findCat('programming');
    if (prog) {
      updCat.run('programming-languages', 'Programming Languages', 'Compiled, scripting & systems foundations', String(prog.icon_name || 'code'), 'programming', '#DC263B', 10.6, 0, JSON.stringify(['web-development', 'computer-science']), 0, Number(prog.id));
    }
    const web = findCat('web-development');
    if (web) {
      updCat.run('web-development', 'Web Development', 'Semantic markup, styling & interactivity', String(web.icon_name || 'globe'), 'web', '#F5F7FA', 11.0, 60, JSON.stringify(['programming-languages', 'design-creative']), 1, Number(web.id));
    }
    const cs = findCat('core-cs');
    if (cs) {
      updCat.run('computer-science', 'Computer Science', 'Data structures, OS & network architecture', String(cs.icon_name || 'cpu'), 'cs', '#9AA2AE', 10.8, 120, JSON.stringify(['programming-languages', 'cybersecurity', 'ai-emerging-tech']), 2, Number(cs.id));
    }
    const spec = findCat('specializations');
    let aiCatId = 0;
    if (spec) {
      updCat.run('ai-emerging-tech', 'AI & Emerging Technology', 'Intelligent workflows & generative systems', 'brain', 'ai', '#FF4D5E', 11.4, 180, JSON.stringify(['programming-languages', 'computer-science', 'design-creative']), 3, Number(spec.id));
      aiCatId = Number(spec.id);
    }

    let cyberCatId = Number(findCat('cybersecurity')?.id || 0);
    if (!cyberCatId) {
      const r = insCat.run('cybersecurity', 'Cybersecurity', 'Threat awareness & network defense principles', 'shield', 'cyber', '#DC263B', 10.6, 240, JSON.stringify(['computer-science', 'web-development']), 4);
      cyberCatId = Number(r.lastInsertRowid);
    }

    let designCatId = Number(findCat('design-creative')?.id || 0);
    if (!designCatId) {
      const r = insCat.run('design-creative', 'Design & Creative Development', 'UI/UX design craft & vibe coding', 'palette', 'design', '#CBD2DC', 10.8, 300, JSON.stringify(['web-development', 'ai-emerging-tech']), 5);
      designCatId = Number(r.lastInsertRowid);
    }

    // Reassign moved specialization skills cleanly
    const allCats = db.prepare('SELECT id, slug FROM skill_categories').all() as Array<{ id: number; slug: string }>;
    const catBySlug = new Map(allCats.map((c) => [c.slug, c.id]));
    const progId = catBySlug.get('programming-languages') || Number(prog?.id || 1);
    const webId = catBySlug.get('web-development') || Number(web?.id || 2);
    const csId = catBySlug.get('computer-science') || Number(cs?.id || 3);
    aiCatId = catBySlug.get('ai-emerging-tech') || aiCatId;

    // Move security & design skills if present
    db.prepare(`UPDATE skills SET category_id = ?, name = 'Cybersecurity Fundamentals', learning_status = 'Learning' WHERE LOWER(name) IN ('cybersecurity', 'cybersecurity fundamentals')`).run(cyberCatId);
    db.prepare(`UPDATE skills SET category_id = ?, name = 'Ethical Hacking Learning', learning_status = 'Learning' WHERE LOWER(name) LIKE 'ethical hacking%'`).run(cyberCatId);
    db.prepare(`UPDATE skills SET category_id = ?, learning_status = 'Practicing' WHERE LOWER(name) LIKE '%ui/ux%'`).run(designCatId);
    db.prepare(`UPDATE skills SET category_id = ?, learning_status = 'Practicing' WHERE LOWER(name) = 'vibe coding'`).run(designCatId);
    db.prepare(`UPDATE skills SET name = 'Artificial Intelligence', learning_status = 'Familiar' WHERE LOWER(name) = 'ai / ml'`).run();

    // Ensure factual canonical skills exist across the 6 galaxies
    const existingSkillNames = new Set(
      (db.prepare('SELECT LOWER(name) AS n, category_id FROM skills').all() as Array<{ n: string; category_id: number }>).map(
        (r) => `${r.category_id}:${r.n}`
      )
    );
    const insSkill = db.prepare(
      `INSERT INTO skills (category_id, name, description, level, learning_status, proficiency, status, icon_name, icon_url, icon_fit, icon_position, image_url, planet_size, orbit_radius, orbit_angle, glow_intensity, related_skills_json, project_examples_json, is_featured, sort_order, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, '', 'published', ?, '', 'contain', 'center', '', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );

    const ensureSkill = (
      catId: number,
      name: string,
      desc: string,
      level: 'core' | 'learning',
      learningStatus: 'Familiar' | 'Practicing' | 'Learning',
      icon: string,
      size: number,
      orbR: number,
      orbA: number,
      glow: number,
      related: string[],
      projects: string[],
      feat: number,
      order: number
    ) => {
      const key = `${catId}:${name.toLowerCase()}`;
      if (!existingSkillNames.has(key)) {
        insSkill.run(catId, name, desc, level, learningStatus, icon, size, orbR, orbA, glow, JSON.stringify(related), JSON.stringify(projects), feat, order, ts, ts);
        existingSkillNames.add(key);
      }
    };

    ensureSkill(progId, 'JavaScript', 'Dynamic scripting, ES modules & interactive web programming', 'core', 'Practicing', 'zap', 1.15, 3.8, 288, 1.15, ['HTML', 'CSS', 'Frontend Development'], ['family-tree', 'portfolio'], 1, 4);
    ensureSkill(webId, 'Frontend Development', 'Component architecture, DOM craft & state-driven UI', 'core', 'Practicing', 'layers', 1.15, 3.9, 288, 1.1, ['JavaScript', 'UI/UX Design', 'Responsive Design'], ['family-tree', 'portfolio'], 1, 9);
    ensureSkill(aiCatId, 'Machine Learning', 'Exploring data patterns, model concepts & Python ML basics', 'learning', 'Learning', 'cpu', 1.12, 3.6, 90, 1.15, ['Artificial Intelligence', 'Python', 'Data Structures & Algorithms'], ['ai-buddy'], 1, 14);
    ensureSkill(aiCatId, 'Generative AI Exploration', 'Experimenting with LLM capabilities, agents & workflows', 'learning', 'Learning', 'sparkles', 1.05, 4.1, 270, 1.1, ['Prompt Engineering', 'Artificial Intelligence', 'Vibe Coding'], ['ai-buddy', 'portfolio'], 0, 16);
    ensureSkill(cyberCatId, 'Network Security Concepts', 'Understanding firewalls, TLS encryption & threat surfaces', 'learning', 'Learning', 'network', 1.05, 3.7, 240, 1.05, ['Computer Networks', 'Cybersecurity Fundamentals'], [], 0, 19);
    ensureSkill(designCatId, 'Creative Development', 'Interactive canvas, 3D WebGL & tactile digital experiences', 'core', 'Practicing', 'wand', 1.15, 3.6, 120, 1.2, ['UI/UX Design', 'JavaScript', 'Vibe Coding'], ['portfolio'], 1, 21);

    // Enrich orbital angles, sizes, related links & factual project links across all rows cleanly
    const enrichRules: Array<{
      match: string;
      catId?: number;
      status: 'Familiar' | 'Practicing' | 'Learning';
      size: number;
      orbR: number;
      orbA: number;
      glow: number;
      related: string[];
      projects: string[];
    }> = [
      { match: 'c', catId: progId, status: 'Practicing', size: 1.0, orbR: 2.6, orbA: 0, glow: 0.95, related: ['C++', 'Operating Systems', 'Data Structures & Algorithms'], projects: [] },
      { match: 'c++', catId: progId, status: 'Practicing', size: 1.15, orbR: 3.1, orbA: 72, glow: 1.1, related: ['C', 'Data Structures & Algorithms', 'Java'], projects: [] },
      { match: 'python', catId: progId, status: 'Practicing', size: 1.2, orbR: 3.6, orbA: 144, glow: 1.2, related: ['Artificial Intelligence', 'Machine Learning', 'Prompt Engineering'], projects: ['ai-buddy'] },
      { match: 'java', catId: progId, status: 'Practicing', size: 1.05, orbR: 3.3, orbA: 216, glow: 1.0, related: ['C++', 'Data Structures & Algorithms'], projects: [] },
      { match: 'javascript', status: 'Practicing', size: 1.18, orbR: 3.8, orbA: 288, glow: 1.18, related: ['HTML', 'CSS', 'Frontend Development', 'Creative Development'], projects: ['family-tree', 'portfolio'] },
      { match: 'html', catId: webId, status: 'Practicing', size: 1.08, orbR: 2.7, orbA: 0, glow: 1.0, related: ['CSS', 'Responsive Design', 'Frontend Development'], projects: ['family-tree', 'portfolio'] },
      { match: 'css', catId: webId, status: 'Practicing', size: 1.1, orbR: 3.2, orbA: 72, glow: 1.05, related: ['HTML', 'Responsive Design', 'UI/UX Design'], projects: ['family-tree', 'portfolio'] },
      { match: 'responsive design', catId: webId, status: 'Practicing', size: 1.04, orbR: 3.5, orbA: 216, glow: 1.0, related: ['CSS', 'UI/UX Design', 'Frontend Development'], projects: ['family-tree', 'portfolio'] },
      { match: 'frontend development', catId: webId, status: 'Practicing', size: 1.16, orbR: 3.9, orbA: 288, glow: 1.15, related: ['HTML', 'CSS', 'JavaScript', 'UI/UX Design'], projects: ['family-tree', 'portfolio'] },
      { match: 'data structures & algorithms', catId: csId, status: 'Practicing', size: 1.22, orbR: 2.9, orbA: 0, glow: 1.18, related: ['C++', 'Java', 'Operating Systems'], projects: [] },
      { match: 'operating systems', catId: csId, status: 'Familiar', size: 1.06, orbR: 3.4, orbA: 120, glow: 1.0, related: ['C', 'Data Structures & Algorithms', 'Computer Networks'], projects: [] },
      { match: 'computer networks', catId: csId, status: 'Learning', size: 1.08, orbR: 3.8, orbA: 240, glow: 1.08, related: ['Network Security Concepts', 'Cybersecurity Fundamentals'], projects: [] },
      { match: 'artificial intelligence', catId: aiCatId, status: 'Familiar', size: 1.22, orbR: 2.8, orbA: 0, glow: 1.25, related: ['Python', 'Machine Learning', 'Prompt Engineering'], projects: ['ai-buddy'] },
      { match: 'machine learning', catId: aiCatId, status: 'Learning', size: 1.12, orbR: 3.5, orbA: 90, glow: 1.15, related: ['Python', 'Artificial Intelligence', 'Data Structures & Algorithms'], projects: ['ai-buddy'] },
      { match: 'prompt engineering', catId: aiCatId, status: 'Practicing', size: 1.16, orbR: 3.2, orbA: 180, glow: 1.2, related: ['Generative AI Exploration', 'Vibe Coding', 'Artificial Intelligence'], projects: ['ai-buddy'] },
      { match: 'generative ai exploration', catId: aiCatId, status: 'Learning', size: 1.06, orbR: 3.9, orbA: 270, glow: 1.12, related: ['Prompt Engineering', 'Vibe Coding'], projects: ['ai-buddy', 'portfolio'] },
      { match: 'cybersecurity fundamentals', catId: cyberCatId, status: 'Learning', size: 1.18, orbR: 2.9, orbA: 0, glow: 1.18, related: ['Ethical Hacking Learning', 'Network Security Concepts', 'Computer Networks'], projects: [] },
      { match: 'ethical hacking learning', catId: cyberCatId, status: 'Learning', size: 1.08, orbR: 3.5, orbA: 120, glow: 1.12, related: ['Cybersecurity Fundamentals', 'Network Security Concepts'], projects: [] },
      { match: 'network security concepts', catId: cyberCatId, status: 'Learning', size: 1.06, orbR: 3.8, orbA: 240, glow: 1.08, related: ['Computer Networks', 'Cybersecurity Fundamentals'], projects: [] },
      { match: 'ui/ux design', catId: designCatId, status: 'Practicing', size: 1.18, orbR: 2.9, orbA: 0, glow: 1.15, related: ['CSS', 'Responsive Design', 'Creative Development'], projects: ['portfolio', 'family-tree'] },
      { match: 'creative development', catId: designCatId, status: 'Practicing', size: 1.16, orbR: 3.5, orbA: 120, glow: 1.22, related: ['UI/UX Design', 'JavaScript', 'Vibe Coding'], projects: ['portfolio'] },
      { match: 'vibe coding', catId: designCatId, status: 'Practicing', size: 1.12, orbR: 3.7, orbA: 240, glow: 1.18, related: ['Prompt Engineering', 'Creative Development', 'Generative AI Exploration'], projects: ['portfolio'] }
    ];

    const updMeta = db.prepare(
      `UPDATE skills SET learning_status = ?, planet_size = ?, orbit_radius = ?, orbit_angle = ?, glow_intensity = ?, related_skills_json = ?, project_examples_json = ? WHERE LOWER(name) = ?`
    );
    for (const r of enrichRules) {
      updMeta.run(
        r.status,
        r.size,
        r.orbR,
        r.orbA,
        r.glow,
        JSON.stringify(r.related),
        JSON.stringify(r.projects),
        r.match
      );
    }

    // Merge skillsUniverse animation defaults if missing
    const curAnim = getSetting<Record<string, unknown>>('animations', {});
    if (!curAnim.skillsUniverse) {
      setSetting('animations', { ...curAnim, skillsUniverse: { ...DEFAULT_SKILLS_UNIVERSE_CONFIG } });
    }

    // Refresh published snapshot skillCategories/skills/animations if published snapshot has legacy 4 categories
    const pubRow = db.prepare('SELECT snapshot_json, version_num FROM published_state WHERE id = 1').get() as
      | { snapshot_json: string; version_num: number }
      | undefined;
    if (pubRow) {
      try {
        const snap = JSON.parse(pubRow.snapshot_json) as Record<string, unknown>;
        const pubCats = Array.isArray(snap.skillCategories) ? (snap.skillCategories as Array<Record<string, unknown>>) : [];
        if (pubCats.length > 0 && !pubCats[0]?.galaxy_theme) {
          const fresh = assembleDraftState();
          snap.skillCategories = fresh.skillCategories;
          snap.skills = fresh.skills;
          if (snap.settings && typeof snap.settings === 'object') {
            (snap.settings as Record<string, unknown>).animations = fresh.settings.animations;
          }
          db.prepare('UPDATE published_state SET snapshot_json = ? WHERE id = 1').run(JSON.stringify(snap));
        }
      } catch {
        // Non-fatal
      }
    }
  }
}

const CONSTELLATION_PALETTE_BY_THEME: Record<string, string> = {
  programming: '#3987FF',
  web: '#20D6D2',
  cs: '#A879FF',
  ai: '#FFC857',
  cyber: '#DC263B',
  design: '#FF75B5'
};

function upgradeConstellationAccentPalette(): void {
  const cats = db.prepare('SELECT id, slug, galaxy_theme, accent_hex FROM skill_categories').all() as Array<{
    id: number;
    slug: string;
    galaxy_theme: string;
    accent_hex: string;
  }>;
  if (!cats.length) return;

  const isLegacyMono = (theme: string, hex: string) => {
    const h = String(hex || '').trim().toUpperCase();
    if (!h) return true;
    if (theme === 'programming' && h === '#DC263B') return true;
    return h === '#F5F7FA' || h === '#9AA2AE' || h === '#FF4D5E' || h === '#CBD2DC';
  };

  let changed = false;
  const upd = db.prepare('UPDATE skill_categories SET accent_hex = ? WHERE id = ?');
  for (const c of cats) {
    const targetHex = CONSTELLATION_PALETTE_BY_THEME[c.galaxy_theme];
    if (targetHex && isLegacyMono(c.galaxy_theme, c.accent_hex)) {
      upd.run(targetHex, c.id);
      changed = true;
    }
  }

  if (changed) {
    const pubRow = db.prepare('SELECT snapshot_json FROM published_state WHERE id = 1').get() as
      | { snapshot_json: string }
      | undefined;
    if (pubRow) {
      try {
        const snap = JSON.parse(pubRow.snapshot_json) as Record<string, unknown>;
        if (Array.isArray(snap.skillCategories)) {
          snap.skillCategories = (snap.skillCategories as Array<Record<string, unknown>>).map((sc) => {
            const theme = String(sc.galaxy_theme || '');
            const targetHex = CONSTELLATION_PALETTE_BY_THEME[theme];
            if (targetHex && isLegacyMono(theme, String(sc.accent_hex || ''))) {
              return { ...sc, accent_hex: targetHex };
            }
            return sc;
          });
          db.prepare('UPDATE published_state SET snapshot_json = ? WHERE id = 1').run(JSON.stringify(snap));
        }
      } catch {
        // Non-fatal
      }
    }
  }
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
  const rawAnim = getSetting<Record<string, unknown>>('animations', {});
  const mergedAnim = {
    ...rawAnim,
    skillsUniverse: {
      ...DEFAULT_SKILLS_UNIVERSE_CONFIG,
      ...((rawAnim.skillsUniverse as Record<string, unknown>) || {})
    }
  };

  const settings = {
    profile: getSetting('profile', {}),
    contact: getSetting('contact', {}),
    typography: getSetting('typography', {}),
    appearance: getSetting('appearance', {}),
    animations: mergedAnim,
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

  const skillCategories: Array<Record<string, unknown>> = (
    db.prepare('SELECT * FROM skill_categories ORDER BY sort_order ASC, id ASC').all() as Array<Record<string, unknown>>
  ).map((c) => ({
    ...c,
    connections: parseJsonArray(String(c.connections_json || '[]'))
  }));
  const skills: Array<Record<string, unknown>> = (
    db.prepare('SELECT * FROM skills ORDER BY sort_order ASC, id ASC').all() as Array<Record<string, unknown>>
  ).map((s) => ({
    ...s,
    relatedSkills: parseJsonArray(String(s.related_skills_json || '[]')),
    projectExamples: parseJsonArray(String(s.project_examples_json || '[]')),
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

export function getMediaUsageMap(): Record<string, string[]> {
  const usage: Record<string, string[]> = {};
  const addRef = (url: unknown, label: string) => {
    const clean = typeof url === 'string' ? url.trim() : '';
    if (!clean) return;
    if (!usage[clean]) usage[clean] = [];
    if (!usage[clean].includes(label)) {
      usage[clean].push(label);
    }
  };

  const scanSnapshot = (state: ReturnType<typeof assembleDraftState>, prefix = '') => {
    const profile = (state.settings?.profile || {}) as Record<string, unknown>;
    addRef(profile.heroImage, `${prefix}Profile: Primary Photo`);
    addRef(profile.heroImageOriginal, `${prefix}Profile: Original Photo Backup`);
    addRef(profile.polaroidImage, `${prefix}Profile: About Polaroid`);

    const contact = (state.settings?.contact || {}) as Record<string, unknown>;
    addRef(contact.resumeUrl, `${prefix}Contact: Resume Asset`);

    const seo = (state.settings?.seo || {}) as Record<string, unknown>;
    addRef(seo.ogImage, `${prefix}SEO: OpenGraph Image`);

    (state.pages || []).forEach((p) => addRef(p.hero_image, `${prefix}Page: ${String(p.title || p.slug)}`));
    (state.projects || []).forEach((p) => {
      const title = String(p.title || 'Project');
      addRef(p.cover_image, `${prefix}Project Cover: ${title}`);
      const gallery = Array.isArray(p.gallery) ? (p.gallery as Array<Record<string, unknown>>) : [];
      gallery.forEach((g) => addRef(g.image_url, `${prefix}Project Gallery: ${title}`));
    });
    (state.skillCategories || []).forEach((c) => addRef(c.icon_url, `${prefix}Skill Category: ${String(c.name || 'Category')}`));
    (state.skills || []).forEach((s) => {
      addRef(s.icon_url, `${prefix}Skill Icon: ${String(s.name || 'Skill')}`);
      addRef(s.image_url, `${prefix}Skill Image: ${String(s.name || 'Skill')}`);
    });
    (state.milestones || []).forEach((m) => {
      addRef(m.image_url, `${prefix}Journey: ${String(m.title || 'Milestone')}`);
      addRef(m.doc_url, `${prefix}Journey Doc: ${String(m.title || 'Milestone')}`);
    });
    (state.certifications || []).forEach((c) => addRef(c.media_url, `${prefix}Certification: ${String(c.name || 'Cert')}`));
    (state.experience || []).forEach((e) => addRef(e.image_url, `${prefix}Experience: ${String(e.role || 'Entry')}`));
    (state.achievements || []).forEach((a) => addRef(a.image_url, `${prefix}Achievement: ${String(a.title || 'Achievement')}`));
    (state.education || []).forEach((e) => {
      addRef(e.image_url, `${prefix}Education: ${String(e.institution || 'Record')}`);
      addRef(e.doc_url, `${prefix}Education Doc: ${String(e.institution || 'Record')}`);
    });
  };

  scanSnapshot(assembleDraftState(), '');
  const pubRow = db.prepare('SELECT snapshot_json FROM published_state WHERE id = 1').get() as { snapshot_json: string } | undefined;
  if (pubRow) {
    try {
      const pubSnap = JSON.parse(pubRow.snapshot_json) as ReturnType<typeof assembleDraftState>;
      scanSnapshot(pubSnap, '[Published] ');
    } catch {
      // ignore malformed published snapshot
    }
  }

  return usage;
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
        `INSERT INTO skill_categories (slug, name, subtitle, icon_name, icon_url, galaxy_theme, accent_hex, orbit_radius, orbit_angle, connections_json, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      snapshot.skillCategories.forEach((c, idx) => {
        const r = insCat.run(
          String(c.slug || `cat-${idx + 1}`),
          String(c.name || ''),
          String(c.subtitle || ''),
          String(c.icon_name || 'code'),
          String(c.icon_url || ''),
          String(c.galaxy_theme || 'programming'),
          String(c.accent_hex || '#DC263B'),
          Number(c.orbit_radius ?? 10.6),
          Number(c.orbit_angle ?? idx * 60),
          JSON.stringify(c.connections || []),
          Number(c.sort_order ?? idx)
        );
        catIdMap.set(Number(c.id), Number(r.lastInsertRowid));
      });
      const firstCatId = catIdMap.values().next().value || 1;
      const insSkill = db.prepare(
        `INSERT INTO skills (category_id, name, description, level, learning_status, proficiency, status, icon_name, icon_url, icon_fit, icon_position, image_url, planet_size, orbit_radius, orbit_angle, glow_intensity, related_skills_json, project_examples_json, is_featured, sort_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      snapshot.skills.forEach((s, idx) => {
        const mappedCat = catIdMap.get(Number(s.category_id)) || firstCatId;
        insSkill.run(
          mappedCat,
          String(s.name || ''),
          String(s.description || ''),
          String(s.level || 'core'),
          String(s.learning_status || (s.level === 'learning' ? 'Learning' : 'Practicing')),
          String(s.proficiency || ''),
          String(s.status || 'published'),
          String(s.icon_name || 'code'),
          String(s.icon_url || ''),
          String(s.icon_fit || 'contain'),
          String(s.icon_position || 'center'),
          String(s.image_url || ''),
          Number(s.planet_size ?? 1.0),
          Number(s.orbit_radius ?? 3.2),
          Number(s.orbit_angle ?? idx * 45),
          Number(s.glow_intensity ?? 1.0),
          JSON.stringify(s.relatedSkills || []),
          JSON.stringify(s.projectExamples || []),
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
    heroImageOriginal: '/assets/aistudio/portrait-original_96764310.jpg',
    heroImagePosition: 'center center',
    syncProfileImageEverywhere: true,
    showNavAvatar: false,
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
    glowIntensity: 1.0,
    skillsUniverse: { ...DEFAULT_SKILLS_UNIVERSE_CONFIG }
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

  // 4. Seed 6 Connected Skill Galaxies & Authentic Skills
  const catSeeds = [
    ['programming-languages', 'Programming Languages', 'Compiled, scripting & systems foundations', 'code', 'programming', '#3987FF', 10.6, 0, ['web-development', 'computer-science'], 0],
    ['web-development', 'Web Development', 'Semantic markup, styling & interactivity', 'globe', 'web', '#20D6D2', 11.0, 60, ['programming-languages', 'design-creative'], 1],
    ['computer-science', 'Computer Science', 'Data structures, OS & network architecture', 'cpu', 'cs', '#A879FF', 10.8, 120, ['programming-languages', 'cybersecurity', 'ai-emerging-tech'], 2],
    ['ai-emerging-tech', 'AI & Machine Learning', 'Intelligent workflows & generative systems', 'brain', 'ai', '#FFC857', 11.4, 180, ['programming-languages', 'computer-science', 'design-creative'], 3],
    ['cybersecurity', 'Cybersecurity', 'Threat awareness & network defense principles', 'shield', 'cyber', '#DC263B', 10.6, 240, ['computer-science', 'web-development'], 4],
    ['design-creative', 'UI/UX & Creative Development', 'UI/UX design craft & vibe coding', 'palette', 'design', '#FF75B5', 10.8, 300, ['web-development', 'ai-emerging-tech'], 5]
  ] as const;

  const catIds = new Map<string, number>();
  const insCat = db.prepare(
    'INSERT INTO skill_categories (slug, name, subtitle, icon_name, galaxy_theme, accent_hex, orbit_radius, orbit_angle, connections_json, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  for (const [slug, name, subtitle, icon, theme, accent, orbR, orbA, conns, order] of catSeeds) {
    const r = insCat.run(slug, name, subtitle, icon, theme, accent, orbR, orbA, JSON.stringify(conns), order);
    catIds.set(slug, Number(r.lastInsertRowid));
  }

  const skillSeeds = [
    ['programming-languages', 'C', 'Procedural programming fundamentals and memory concepts', 'core', 'Practicing', 'code', 1.0, 2.6, 0, 0.95, ['C++', 'Operating Systems', 'Data Structures & Algorithms'], [], 1],
    ['programming-languages', 'C++', 'Object-oriented programming and competitive problem solving', 'core', 'Practicing', 'braces', 1.15, 3.1, 72, 1.1, ['C', 'Data Structures & Algorithms', 'Java'], [], 1],
    ['programming-languages', 'Python', 'Scripting, automation, and AI/ML exploration', 'core', 'Practicing', 'terminal', 1.2, 3.6, 144, 1.2, ['Artificial Intelligence', 'Machine Learning', 'Prompt Engineering'], ['ai-buddy'], 1],
    ['programming-languages', 'Java', 'Object-oriented software architecture and core fundamentals', 'core', 'Practicing', 'coffee', 1.05, 3.3, 216, 1.0, ['C++', 'Data Structures & Algorithms'], [], 1],
    ['programming-languages', 'JavaScript', 'Dynamic scripting, ES modules & interactive web logic', 'core', 'Practicing', 'zap', 1.18, 3.8, 288, 1.18, ['HTML', 'CSS', 'Frontend Development', 'Creative Development'], ['family-tree', 'portfolio'], 1],
    ['web-development', 'HTML', 'Semantic markup and accessible document structure', 'core', 'Practicing', 'layout', 1.08, 2.7, 0, 1.0, ['CSS', 'Responsive Design', 'Frontend Development'], ['family-tree', 'portfolio'], 1],
    ['web-development', 'CSS', 'Responsive grid/flexbox layouts, tokens, and editorial styling', 'core', 'Practicing', 'palette', 1.1, 3.2, 72, 1.05, ['HTML', 'Responsive Design', 'UI/UX Design'], ['family-tree', 'portfolio'], 1],
    ['web-development', 'JavaScript', 'Interactive DOM engineering and modular client logic', 'core', 'Practicing', 'zap', 1.18, 3.5, 144, 1.18, ['HTML', 'CSS', 'Frontend Development', 'Creative Development'], ['family-tree', 'portfolio'], 1],
    ['web-development', 'Responsive Design', 'Desktop, tablet, and mobile adaptive layouts', 'core', 'Practicing', 'monitor', 1.04, 3.5, 216, 1.0, ['CSS', 'UI/UX Design', 'Frontend Development'], ['family-tree', 'portfolio'], 0],
    ['web-development', 'Frontend Development', 'Component craft, fluid animation & browser UI architecture', 'core', 'Practicing', 'layers', 1.16, 3.9, 288, 1.15, ['HTML', 'CSS', 'JavaScript', 'UI/UX Design'], ['family-tree', 'portfolio'], 1],
    ['computer-science', 'Data Structures & Algorithms', 'Algorithmic thinking and core data organization', 'core', 'Practicing', 'git-branch', 1.22, 2.9, 0, 1.18, ['C++', 'Java', 'Operating Systems'], [], 1],
    ['computer-science', 'Operating Systems', 'Processes, scheduling, memory management, and concurrency', 'core', 'Familiar', 'cpu', 1.06, 3.4, 120, 1.0, ['C', 'Data Structures & Algorithms', 'Computer Networks'], [], 0],
    ['computer-science', 'Computer Networks', 'Protocols, routing, layered architecture, and security basics', 'learning', 'Learning', 'network', 1.08, 3.8, 240, 1.08, ['Network Security Concepts', 'Cybersecurity Fundamentals'], [], 0],
    ['ai-emerging-tech', 'Artificial Intelligence', 'Exploring intelligent agents, reasoning systems & applied AI', 'learning', 'Familiar', 'brain', 1.22, 2.8, 0, 1.25, ['Python', 'Machine Learning', 'Prompt Engineering'], ['ai-buddy'], 1],
    ['ai-emerging-tech', 'Machine Learning', 'Exploring data patterns, model concepts & Python ML workflows', 'learning', 'Learning', 'cpu', 1.12, 3.5, 90, 1.15, ['Python', 'Artificial Intelligence', 'Data Structures & Algorithms'], ['ai-buddy'], 1],
    ['ai-emerging-tech', 'Prompt Engineering', 'Designing structured, reliable AI prompt systems', 'core', 'Practicing', 'terminal', 1.16, 3.2, 180, 1.2, ['Generative AI Exploration', 'Vibe Coding', 'Artificial Intelligence'], ['ai-buddy'], 1],
    ['ai-emerging-tech', 'Generative AI Exploration', 'Experimenting with modern generative tooling and rapid ideation', 'learning', 'Learning', 'sparkles', 1.06, 3.9, 270, 1.12, ['Prompt Engineering', 'Vibe Coding'], ['ai-buddy', 'portfolio'], 0],
    ['cybersecurity', 'Cybersecurity Fundamentals', 'Exploring threat awareness and defensive security basics', 'learning', 'Learning', 'shield', 1.18, 2.9, 0, 1.18, ['Ethical Hacking Learning', 'Network Security Concepts', 'Computer Networks'], [], 1],
    ['cybersecurity', 'Ethical Hacking Learning', 'Learning ethical security testing concepts responsibly', 'learning', 'Learning', 'lock', 1.08, 3.5, 120, 1.12, ['Cybersecurity Fundamentals', 'Network Security Concepts'], [], 0],
    ['cybersecurity', 'Network Security Concepts', 'Understanding firewalls, encryption basics & network defense', 'learning', 'Learning', 'network', 1.06, 3.8, 240, 1.08, ['Computer Networks', 'Cybersecurity Fundamentals'], [], 0],
    ['design-creative', 'UI/UX Design', 'User-centered interface design and interactive clarity', 'core', 'Practicing', 'figma', 1.18, 2.9, 0, 1.15, ['CSS', 'Responsive Design', 'Creative Development'], ['portfolio', 'family-tree'], 1],
    ['design-creative', 'Creative Development', 'Interactive canvas, 3D WebGL & tactile digital experiences', 'core', 'Practicing', 'wand', 1.16, 3.5, 120, 1.22, ['UI/UX Design', 'JavaScript', 'Vibe Coding'], ['portfolio'], 1],
    ['design-creative', 'Vibe Coding', 'Rapid AI-assisted software prototyping and iteration', 'core', 'Practicing', 'sparkles', 1.12, 3.7, 240, 1.18, ['Prompt Engineering', 'Creative Development', 'Generative AI Exploration'], ['portfolio'], 0]
  ] as const;

  const insSkill = db.prepare(
    `INSERT INTO skills (category_id, name, description, level, learning_status, icon_name, icon_url, image_url, planet_size, orbit_radius, orbit_angle, glow_intensity, related_skills_json, project_examples_json, is_featured, sort_order, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, '', '', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  skillSeeds.forEach(([catSlug, name, desc, level, learningStatus, icon, size, orbR, orbA, glow, related, projects, feat], idx) => {
    insSkill.run(
      catIds.get(catSlug) || 1,
      name,
      desc,
      level,
      learningStatus,
      icon,
      size,
      orbR,
      orbA,
      glow,
      JSON.stringify(related),
      JSON.stringify(projects),
      feat,
      idx,
      ts,
      ts
    );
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
