import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  ExternalLink,
  Image as ImageIcon,
  Layers,
  Plus,
  Save,
  Search,
  Star,
  Trash2,
  X
} from 'lucide-react';
import { apiRequest, ApiError } from '../api';
import type {
  MilestoneItem,
  ProfileSettings,
  ProjectGalleryImage,
  ProjectItem,
  SkillCategoryItem,
  SkillItem
} from '../types';

/* ============================================================================
   SECTION 02: ABOUT ME MANAGER
   ============================================================================ */
interface AboutPanelProps {
  profile: ProfileSettings;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
  onPickMedia: (folder: string, cb: (url: string) => void) => void;
}

export const AboutPanel: React.FC<AboutPanelProps> = ({ profile, onRefresh, onNotify, onPickMedia }) => {
  const [form, setForm] = useState<ProfileSettings>({ ...profile });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr('');
    try {
      await apiRequest('/api/admin/settings/profile', {
        method: 'PUT',
        body: JSON.stringify(form)
      });
      await onRefresh();
      onNotify('About Me & Profile settings saved to draft.');
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl uppercase tracking-wide">About Me Manager</h2>
          <p className="text-sm text-[#9AA2AE]">
            Edit your personal introduction, headline, education, professional identity, photographs, and pillars.
          </p>
        </div>
        <button type="submit" disabled={saving} className="cms-btn cms-btn-primary">
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save About Me'}
        </button>
      </div>

      {err && <div className="rounded border border-[#DC263B]/50 bg-[#DC263B]/10 p-3 text-xs text-[#FFB3BB]">{err}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="cms-card p-5 space-y-4">
          <h3 className="font-display text-base uppercase tracking-wide border-b border-white/10 pb-2">
            Identity &amp; Headline
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs text-[#CBD2DC] mb-1">Full Name</label>
              <input
                className="cms-input"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Logo Initials</label>
              <input
                className="cms-input font-display uppercase"
                maxLength={4}
                value={form.initials}
                onChange={(e) => setForm({ ...form, initials: e.target.value.toUpperCase() })}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#CBD2DC] mb-1">Hero Headline</label>
            <input
              className="cms-input"
              value={form.headline}
              onChange={(e) => setForm({ ...form, headline: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">College / Institution</label>
              <input
                className="cms-input"
                value={form.college}
                onChange={(e) => setForm({ ...form, college: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Education Summary Line</label>
              <input
                className="cms-input"
                value={form.educationSummary}
                onChange={(e) => setForm({ ...form, educationSummary: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#CBD2DC] mb-1">Hero Introduction Paragraph</label>
            <textarea
              className="cms-textarea min-h-[75px]"
              value={form.heroIntro}
              onChange={(e) => setForm({ ...form, heroIntro: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs text-[#CBD2DC] mb-1">Typing Role Rotation (one per line)</label>
            <textarea
              className="cms-textarea min-h-[85px] font-mono-code text-xs"
              value={(form.roleRotation || []).join('\n')}
              onChange={(e) =>
                setForm({
                  ...form,
                  roleRotation: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean)
                })
              }
            />
          </div>

          <div>
            <label className="block text-xs text-[#CBD2DC] mb-1">
              Professional Identity Titles (comma-separated, used in 3D loader &amp; bio)
            </label>
            <textarea
              className="cms-textarea min-h-[65px] text-xs"
              value={(form.professionalIdentity || []).join(', ')}
              onChange={(e) =>
                setForm({
                  ...form,
                  professionalIdentity: e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean)
                })
              }
            />
          </div>
        </div>

        <div className="cms-card p-5 space-y-4">
          <h3 className="font-display text-base uppercase tracking-wide border-b border-white/10 pb-2">
            Biography, Photos &amp; Interests
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">About Section Title</label>
              <input
                className="cms-input"
                value={form.aboutTitle}
                onChange={(e) => setForm({ ...form, aboutTitle: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Handwriting Tagline</label>
              <input
                className="cms-input"
                value={form.aboutHandwriting}
                onChange={(e) => setForm({ ...form, aboutHandwriting: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-[#CBD2DC] mb-1">Signature Quote</label>
            <input
              className="cms-input"
              value={form.aboutQuote}
              onChange={(e) => setForm({ ...form, aboutQuote: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs text-[#CBD2DC] mb-1">Biography Paragraph 1</label>
            <textarea
              className="cms-textarea min-h-[75px]"
              value={form.aboutBioPrimary}
              onChange={(e) => setForm({ ...form, aboutBioPrimary: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs text-[#CBD2DC] mb-1">Biography Paragraph 2</label>
            <textarea
              className="cms-textarea min-h-[75px]"
              value={form.aboutBioSecondary}
              onChange={(e) => setForm({ ...form, aboutBioSecondary: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs text-[#CBD2DC] mb-1">Personal Interests (comma-separated)</label>
            <input
              className="cms-input"
              value={(form.interests || []).join(', ')}
              onChange={(e) =>
                setForm({
                  ...form,
                  interests: e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean)
                })
              }
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Hero Photograph</label>
              <div className="flex gap-2">
                <input
                  className="cms-input text-xs"
                  value={form.heroImage}
                  onChange={(e) => setForm({ ...form, heroImage: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => onPickMedia('profile', (url) => setForm({ ...form, heroImage: url }))}
                  className="cms-btn cms-btn-secondary shrink-0 px-2.5"
                >
                  <ImageIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Polaroid Photograph</label>
              <div className="flex gap-2">
                <input
                  className="cms-input text-xs"
                  value={form.polaroidImage}
                  onChange={(e) => setForm({ ...form, polaroidImage: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => onPickMedia('profile', (url) => setForm({ ...form, polaroidImage: url }))}
                  className="cms-btn cms-btn-secondary shrink-0 px-2.5"
                >
                  <ImageIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Polaroid Caption</label>
              <input
                className="cms-input text-xs"
                value={form.polaroidCaption}
                onChange={(e) => setForm({ ...form, polaroidCaption: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Hero Note Sticker</label>
              <input
                className="cms-input text-xs"
                value={form.heroSticker}
                onChange={(e) => setForm({ ...form, heroSticker: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Languages Stat</label>
              <input
                type="number"
                min={1}
                className="cms-input text-xs tabular-nums"
                value={form.languagesMetricCount}
                onChange={(e) => setForm({ ...form, languagesMetricCount: Number(e.target.value || 4) })}
              />
            </div>
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Focus Areas Stat</label>
              <input
                type="number"
                min={1}
                className="cms-input text-xs tabular-nums"
                value={form.focusAreasMetricCount}
                onChange={(e) => setForm({ ...form, focusAreasMetricCount: Number(e.target.value || 6) })}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Mindset Pillars */}
      <div className="cms-card p-5 space-y-3">
        <h3 className="font-display text-base uppercase tracking-wide">Mindset Pillar Cards (01 / 02 / 03)</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {(form.pillars || []).map((pillar, i) => (
            <div key={i} className="cms-subcard p-3.5 space-y-2.5">
              <div className="flex gap-2">
                <input
                  className="cms-input w-16 font-mono-code text-xs"
                  value={pillar.index}
                  onChange={(e) => {
                    const next = [...form.pillars];
                    next[i] = { ...pillar, index: e.target.value };
                    setForm({ ...form, pillars: next });
                  }}
                />
                <input
                  className="cms-input flex-1 font-semibold text-xs"
                  value={pillar.title}
                  onChange={(e) => {
                    const next = [...form.pillars];
                    next[i] = { ...pillar, title: e.target.value };
                    setForm({ ...form, pillars: next });
                  }}
                />
              </div>
              <textarea
                className="cms-textarea min-h-[70px] text-xs"
                value={pillar.description}
                onChange={(e) => {
                  const next = [...form.pillars];
                  next[i] = { ...pillar, description: e.target.value };
                  setForm({ ...form, pillars: next });
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </form>
  );
};

/* ============================================================================
   SECTION 03: LIVE PROJECTS MANAGER
   ============================================================================ */
interface ProjectsPanelProps {
  projects: ProjectItem[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
  onPickMedia: (folder: string, cb: (url: string) => void) => void;
}

const emptyProject = (): Partial<ProjectItem> => ({
  title: '',
  slug: '',
  category: 'Web Development',
  short_desc: '',
  full_desc: '',
  objectives: [],
  features: [],
  challenges: '',
  solutions: '',
  outcomes: '',
  techStack: [],
  cover_image: '/assets/project-portfolio.svg',
  cover_alt: '',
  github_url: '',
  live_url: '',
  status: 'published',
  isFeatured: false,
  gallery: []
});

export const ProjectsPanel: React.FC<ProjectsPanelProps> = ({ projects, onRefresh, onNotify, onPickMedia }) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [editing, setEditing] = useState<Partial<ProjectItem> | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.techStack.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projects, search, statusFilter]);

  const moveProject = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= projects.length) return;
    const copy = [...projects];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    await apiRequest('/api/admin/projects/reorder', {
      method: 'PUT',
      body: JSON.stringify({ ids: copy.map((p) => p.id) })
    });
    await onRefresh();
    onNotify('Project display order updated.');
  };

  const togglePublish = async (p: ProjectItem) => {
    await apiRequest(`/api/admin/projects/${p.id}`, {
      method: 'PUT',
      body: JSON.stringify({
        ...p,
        status: p.status === 'published' ? 'draft' : 'published'
      })
    });
    await onRefresh();
    onNotify(`Project "${p.title}" set to ${p.status === 'published' ? 'draft' : 'published'}.`);
  };

  const deleteProject = async (p: ProjectItem) => {
    await apiRequest(`/api/admin/projects/${p.id}`, { method: 'DELETE' });
    await onRefresh();
    onNotify(`Deleted project "${p.title}".`);
  };

  const saveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setErr('');
    try {
      if (editing.id) {
        await apiRequest(`/api/admin/projects/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(editing)
        });
        onNotify(`Updated project "${editing.title}".`);
      } else {
        await apiRequest('/api/admin/projects', {
          method: 'POST',
          body: JSON.stringify(editing)
        });
        onNotify(`Created project "${editing.title}".`);
      }
      await onRefresh();
      setEditing(null);
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to save project.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl uppercase tracking-wide">Projects Manager</h2>
          <p className="text-sm text-[#9AA2AE]">
            Add unlimited projects with cover photography, multi-image galleries, objectives, challenges, outcomes, and draft staging.
          </p>
        </div>
        <button type="button" onClick={() => setEditing(emptyProject())} className="cms-btn cms-btn-primary">
          <Plus className="w-4 h-4" /> New Project
        </button>
      </div>

      {/* Filters */}
      <div className="cms-card p-3.5 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#9AA2AE] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            className="cms-input pl-9"
            placeholder="Filter by title, category, or stack..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-1.5">
          {(['all', 'published', 'draft'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`cms-btn capitalize ${statusFilter === st ? 'cms-btn-primary' : 'cms-btn-secondary'}`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="grid grid-cols-1 gap-3">
        {filtered.map((p, idx) => (
          <div key={p.id} className="cms-card p-4 flex flex-wrap sm:flex-nowrap items-center gap-4">
            <img
              src={p.cover_image || '/assets/project-portfolio.svg'}
              alt={p.cover_alt || p.title}
              className="w-24 h-16 rounded object-cover bg-[#08090C] border border-white/10 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-semibold text-sm text-[#F5F7FA]">{p.title}</h3>
                <span className="text-[11px] font-mono-code text-[#9AA2AE]">/{p.slug}</span>
                {p.isFeatured && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-amber-300">
                    <Star className="w-3 h-3 fill-amber-300" /> Featured
                  </span>
                )}
                <span
                  className={`text-[11px] font-semibold uppercase ${
                    p.status === 'published' ? 'text-emerald-400' : 'text-amber-300'
                  }`}
                >
                  {p.status}
                </span>
              </div>
              <p className="text-xs text-[#9AA2AE] mt-1 line-clamp-1">{p.short_desc}</p>
              <p className="text-[11px] text-[#9AA2AE] mt-1">
                {p.category} &middot; {p.techStack.join(' · ')} &middot; {(p.gallery || []).length} gallery images
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {statusFilter === 'all' && !search && (
                <>
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveProject(idx, -1)}
                    className="cms-btn cms-btn-secondary p-2"
                    title="Move Up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === filtered.length - 1}
                    onClick={() => moveProject(idx, 1)}
                    className="cms-btn cms-btn-secondary p-2"
                    title="Move Down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
              <button type="button" onClick={() => togglePublish(p)} className="cms-btn cms-btn-secondary">
                {p.status === 'published' ? 'Unpublish' : 'Publish'}
              </button>
              <button type="button" onClick={() => setEditing({ ...p })} className="cms-btn cms-btn-primary">
                <Edit3 className="w-3.5 h-3.5" /> Edit
              </button>
              <button type="button" onClick={() => deleteProject(p)} className="cms-btn cms-btn-danger p-2" title="Delete">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Editor */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form
            onSubmit={saveProject}
            className="cms-card w-full max-w-4xl p-6 space-y-4 max-h-[92vh] overflow-y-auto border border-white/15"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-lg uppercase">
                {editing.id ? `Edit Project: ${editing.title}` : 'Add New Project'}
              </h3>
              <button type="button" onClick={() => setEditing(null)} className="text-[#9AA2AE] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {err && <div className="rounded border border-[#DC263B]/50 bg-[#DC263B]/10 p-3 text-xs text-[#FFB3BB]">{err}</div>}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs text-[#CBD2DC] mb-1">Project Title *</label>
                <input
                  className="cms-input"
                  value={editing.title || ''}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Category</label>
                <input
                  className="cms-input"
                  value={editing.category || ''}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">URL Slug (#project/slug)</label>
                <input
                  className="cms-input font-mono-code text-xs"
                  placeholder="auto-generated if blank"
                  value={editing.slug || ''}
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Status</label>
                <select
                  className="cms-select"
                  value={editing.status || 'published'}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value === 'draft' ? 'draft' : 'published' })
                  }
                >
                  <option value="published">Published (Visible Live)</option>
                  <option value="draft">Draft (Preview Only)</option>
                </select>
              </div>
              <div className="flex items-end pb-2">
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.isFeatured)}
                    onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })}
                    className="accent-[#DC263B]"
                  />
                  Featured Project
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Short Card Description</label>
              <textarea
                className="cms-textarea min-h-[65px]"
                value={editing.short_desc || ''}
                onChange={(e) => setEditing({ ...editing, short_desc: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Full Project Description</label>
              <textarea
                className="cms-textarea min-h-[90px]"
                value={editing.full_desc || ''}
                onChange={(e) => setEditing({ ...editing, full_desc: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Technologies (comma-separated)</label>
                <input
                  className="cms-input"
                  value={(editing.techStack || []).join(', ')}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      techStack: e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                    })
                  }
                />
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">GitHub URL</label>
                <input
                  className="cms-input"
                  placeholder="https://github.com/..."
                  value={editing.github_url || ''}
                  onChange={(e) => setEditing({ ...editing, github_url: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Live Demo URL</label>
                <input
                  className="cms-input"
                  placeholder="https://..."
                  value={editing.live_url || ''}
                  onChange={(e) => setEditing({ ...editing, live_url: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Cover Image</label>
                <div className="flex gap-2">
                  <input
                    className="cms-input text-xs"
                    value={editing.cover_image || ''}
                    onChange={(e) => setEditing({ ...editing, cover_image: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onPickMedia('projects', (url) => setEditing({ ...editing, cover_image: url }))
                    }
                    className="cms-btn cms-btn-secondary shrink-0"
                  >
                    <ImageIcon className="w-4 h-4" /> Pick
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Project Objectives (one per line)</label>
                <textarea
                  className="cms-textarea min-h-[80px] text-xs"
                  value={(editing.objectives || []).join('\n')}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      objectives: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean)
                    })
                  }
                />
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Key Features / Highlights (one per line)</label>
                <textarea
                  className="cms-textarea min-h-[80px] text-xs"
                  value={(editing.features || []).join('\n')}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      features: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean)
                    })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Challenges</label>
                <textarea
                  className="cms-textarea min-h-[70px] text-xs"
                  value={editing.challenges || ''}
                  onChange={(e) => setEditing({ ...editing, challenges: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Solutions</label>
                <textarea
                  className="cms-textarea min-h-[70px] text-xs"
                  value={editing.solutions || ''}
                  onChange={(e) => setEditing({ ...editing, solutions: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Outcomes</label>
                <textarea
                  className="cms-textarea min-h-[70px] text-xs"
                  value={editing.outcomes || ''}
                  onChange={(e) => setEditing({ ...editing, outcomes: e.target.value })}
                />
              </div>
            </div>

            {/* Project Gallery */}
            <div className="cms-subcard p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wide">Project Screenshot Gallery</h4>
                  <p className="text-[11px] text-[#9AA2AE]">Multiple screenshots with captions and alt text.</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onPickMedia('projects', (url) => {
                      const nextGallery: ProjectGalleryImage[] = [
                        ...(editing.gallery || []),
                        { image_url: url, caption: '', alt_text: editing.title || 'Project screenshot' }
                      ];
                      setEditing({ ...editing, gallery: nextGallery });
                    })
                  }
                  className="cms-btn cms-btn-secondary"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Screenshot
                </button>
              </div>
              {(editing.gallery || []).length === 0 ? (
                <p className="text-xs text-[#9AA2AE]">No extra gallery screenshots attached.</p>
              ) : (
                <div className="space-y-2">
                  {(editing.gallery || []).map((g, gi) => (
                    <div key={gi} className="flex flex-wrap items-center gap-2.5 bg-[#08090C] p-2.5 rounded border border-white/5">
                      <img src={g.image_url} alt={g.alt_text} className="w-16 h-11 rounded object-cover" />
                      <input
                        className="cms-input flex-1 min-w-[140px] text-xs"
                        placeholder="Caption"
                        value={g.caption}
                        onChange={(e) => {
                          const next = [...(editing.gallery || [])];
                          next[gi] = { ...g, caption: e.target.value };
                          setEditing({ ...editing, gallery: next });
                        }}
                      />
                      <input
                        className="cms-input flex-1 min-w-[140px] text-xs"
                        placeholder="Alt text"
                        value={g.alt_text}
                        onChange={(e) => {
                          const next = [...(editing.gallery || [])];
                          next[gi] = { ...g, alt_text: e.target.value };
                          setEditing({ ...editing, gallery: next });
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = [...(editing.gallery || [])];
                          next.splice(gi, 1);
                          setEditing({ ...editing, gallery: next });
                        }}
                        className="cms-btn cms-btn-danger p-2"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-white/10">
              <button type="button" onClick={() => setEditing(null)} className="cms-btn cms-btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="cms-btn cms-btn-primary">
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Project'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   SECTION 04: SKILLS MANAGER (NO PROFICIENCY PERCENTAGES)
   ============================================================================ */
interface SkillsPanelProps {
  categories: SkillCategoryItem[];
  skills: SkillItem[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
  onPickMedia: (folder: string, cb: (url: string) => void) => void;
}

const ICON_CHOICES = ['code', 'terminal', 'coffee', 'layout', 'palette', 'zap', 'monitor', 'git-branch', 'cpu', 'network', 'brain', 'wand', 'shield', 'lock', 'figma', 'globe', 'sparkles'];

export const SkillsPanel: React.FC<SkillsPanelProps> = ({
  categories,
  skills,
  onRefresh,
  onNotify,
  onPickMedia
}) => {
  const [catName, setCatName] = useState('');
  const [catSub, setCatSub] = useState('');
  const [editingSkill, setEditingSkill] = useState<Partial<SkillItem> | null>(null);
  const [saving, setSaving] = useState(false);

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    await apiRequest('/api/admin/skill-categories', {
      method: 'POST',
      body: JSON.stringify({ name: catName.trim(), subtitle: catSub.trim(), icon_name: 'code' })
    });
    setCatName('');
    setCatSub('');
    await onRefresh();
    onNotify('Added new skill category.');
  };

  const deleteCategory = async (cat: SkillCategoryItem) => {
    await apiRequest(`/api/admin/skill-categories/${cat.id}`, { method: 'DELETE' });
    await onRefresh();
    onNotify(`Deleted category "${cat.name}".`);
  };

  const saveSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSkill) return;
    setSaving(true);
    try {
      if (editingSkill.id) {
        await apiRequest(`/api/admin/skills/${editingSkill.id}`, {
          method: 'PUT',
          body: JSON.stringify(editingSkill)
        });
        onNotify(`Updated skill "${editingSkill.name}".`);
      } else {
        await apiRequest('/api/admin/skills', {
          method: 'POST',
          body: JSON.stringify(editingSkill)
        });
        onNotify(`Added skill "${editingSkill.name}".`);
      }
      await onRefresh();
      setEditingSkill(null);
    } finally {
      setSaving(false);
    }
  };

  const moveSkill = async (catId: number, catSkills: SkillItem[], idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= catSkills.length) return;
    const copy = [...catSkills];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    const otherIds = skills.filter((s) => s.category_id !== catId).map((s) => s.id);
    await apiRequest('/api/admin/skills/reorder', {
      method: 'PUT',
      body: JSON.stringify({ ids: [...copy.map((s) => s.id), ...otherIds] })
    });
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl uppercase tracking-wide">Skills &amp; Technologies Manager</h2>
          <p className="text-sm text-[#9AA2AE]">
            Organize skills into Core Working Skills vs Exploring &amp; Learning categories with clean icons (no proficiency percentages).
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditingSkill({
              category_id: categories[0]?.id || 1,
              name: '',
              description: '',
              level: 'core',
              icon_name: 'code',
              icon_url: '',
              image_url: '',
              isFeatured: true
            })
          }
          className="cms-btn cms-btn-primary"
        >
          <Plus className="w-4 h-4" /> Add Skill
        </button>
      </div>

      {/* Add Category Bar */}
      <form onSubmit={addCategory} className="cms-card p-4 flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[180px]">
          <label className="block text-xs text-[#CBD2DC] mb-1">New Skill Category</label>
          <input
            className="cms-input"
            placeholder="e.g. Cloud & DevOps"
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            required
          />
        </div>
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs text-[#CBD2DC] mb-1">Category Subtitle</label>
          <input
            className="cms-input"
            placeholder="Tools and workflows"
            value={catSub}
            onChange={(e) => setCatSub(e.target.value)}
          />
        </div>
        <button type="submit" className="cms-btn cms-btn-secondary">
          <Plus className="w-4 h-4" /> Create Category
        </button>
      </form>

      {/* Categories & Items */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {categories.map((cat) => {
          const catSkills = skills.filter((s) => s.category_id === cat.id);
          return (
            <div key={cat.id} className="cms-card p-5 space-y-3">
              <div className="flex items-start justify-between border-b border-white/10 pb-3">
                <div>
                  <h3 className="font-display text-base uppercase tracking-wide">{cat.name}</h3>
                  <p className="text-xs text-[#9AA2AE]">{cat.subtitle}</p>
                </div>
                {catSkills.length === 0 && (
                  <button type="button" onClick={() => deleteCategory(cat)} className="cms-btn cms-btn-danger p-1.5">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="space-y-2">
                {catSkills.map((sk, idx) => (
                  <div key={sk.id} className="cms-subcard px-3 py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#F5F7FA]">{sk.name}</span>
                        <span
                          className={`text-[10px] font-semibold uppercase ${
                            sk.level === 'core' ? 'text-[#F5F7FA]' : 'text-[#DC263B]'
                          }`}
                        >
                          {sk.level === 'core' ? 'Core' : 'Learning'}
                        </span>
                        {sk.isFeatured && <Star className="w-3 h-3 text-amber-300 fill-amber-300" />}
                      </div>
                      {sk.description && <p className="text-[11px] text-[#9AA2AE] truncate">{sk.description}</p>}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveSkill(cat.id, catSkills, idx, -1)}
                        className="cms-btn cms-btn-secondary p-1.5"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === catSkills.length - 1}
                        onClick={() => moveSkill(cat.id, catSkills, idx, 1)}
                        className="cms-btn cms-btn-secondary p-1.5"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingSkill({ ...sk })}
                        className="cms-btn cms-btn-secondary p-1.5"
                      >
                        <Edit3 className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await apiRequest(`/api/admin/skills/${sk.id}`, { method: 'DELETE' });
                          await onRefresh();
                          onNotify(`Removed skill "${sk.name}".`);
                        }}
                        className="cms-btn cms-btn-danger p-1.5"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
                {catSkills.length === 0 && <p className="text-xs text-[#9AA2AE] py-3">No skills in this category yet.</p>}
              </div>
            </div>
          );
        })}
      </div>

      {editingSkill && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form onSubmit={saveSkill} className="cms-card w-full max-w-lg p-6 space-y-4 border border-white/15">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-lg uppercase">{editingSkill.id ? 'Edit Skill' : 'Add Skill'}</h3>
              <button type="button" onClick={() => setEditingSkill(null)} className="text-[#9AA2AE] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Skill Name *</label>
                <input
                  className="cms-input"
                  value={editingSkill.name || ''}
                  onChange={(e) => setEditingSkill({ ...editingSkill, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Category *</label>
                <select
                  className="cms-select"
                  value={editingSkill.category_id || categories[0]?.id}
                  onChange={(e) => setEditingSkill({ ...editingSkill, category_id: Number(e.target.value) })}
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Stage</label>
                <select
                  className="cms-select"
                  value={editingSkill.level || 'core'}
                  onChange={(e) =>
                    setEditingSkill({ ...editingSkill, level: e.target.value === 'learning' ? 'learning' : 'core' })
                  }
                >
                  <option value="core">Core Working Skill</option>
                  <option value="learning">Exploring &amp; Learning</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Built-In Icon</label>
                <select
                  className="cms-select"
                  value={editingSkill.icon_name || 'code'}
                  onChange={(e) => setEditingSkill({ ...editingSkill, icon_name: e.target.value })}
                >
                  {ICON_CHOICES.map((ic) => (
                    <option key={ic} value={ic}>
                      {ic}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Custom Icon / Badge Image URL (optional)</label>
              <div className="flex gap-2">
                <input
                  className="cms-input text-xs"
                  value={editingSkill.icon_url || ''}
                  onChange={(e) => setEditingSkill({ ...editingSkill, icon_url: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => onPickMedia('skills', (url) => setEditingSkill({ ...editingSkill, icon_url: url }))}
                  className="cms-btn cms-btn-secondary shrink-0"
                >
                  <ImageIcon className="w-4 h-4" /> Browse
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Short Description</label>
              <textarea
                className="cms-textarea min-h-[70px] text-xs"
                value={editingSkill.description || ''}
                onChange={(e) => setEditingSkill({ ...editingSkill, description: e.target.value })}
              />
            </div>

            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editingSkill.isFeatured)}
                onChange={(e) => setEditingSkill({ ...editingSkill, isFeatured: e.target.checked })}
                className="accent-[#DC263B]"
              />
              Featured skill
            </label>

            <div className="flex justify-end gap-2.5 pt-2 border-t border-white/10">
              <button type="button" onClick={() => setEditingSkill(null)} className="cms-btn cms-btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="cms-btn cms-btn-primary">
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Skill'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   SECTION 05: MY JOURNEY SO FAR MANAGER (SYNCS WITH 3D STAIRCASE & NOTEBOOK)
   ============================================================================ */
interface JourneyPanelProps {
  milestones: MilestoneItem[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
  onPickMedia: (folder: string, cb: (url: string) => void) => void;
}

export const JourneyPanel: React.FC<JourneyPanelProps> = ({
  milestones,
  onRefresh,
  onNotify,
  onPickMedia
}) => {
  const [editing, setEditing] = useState<Partial<MilestoneItem> | null>(null);
  const [saving, setSaving] = useState(false);

  const moveMilestone = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= milestones.length) return;
    const copy = [...milestones];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    await apiRequest('/api/admin/milestones/reorder', {
      method: 'PUT',
      body: JSON.stringify({ ids: copy.map((m) => m.id) })
    });
    await onRefresh();
    onNotify('3D Journey staircase sequence updated.');
  };

  const saveMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      if (editing.id) {
        await apiRequest(`/api/admin/milestones/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(editing)
        });
        onNotify(`Updated milestone "${editing.title}".`);
      } else {
        await apiRequest('/api/admin/milestones', {
          method: 'POST',
          body: JSON.stringify(editing)
        });
        onNotify(`Added new 3D Journey step "${editing.title}".`);
      }
      await onRefresh();
      setEditing(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl uppercase tracking-wide">My Journey So Far Manager</h2>
          <p className="text-sm text-[#9AA2AE]">
            Changes here automatically rebuild the 3D WebGL staircase steps, drawer details, digital stardust path, and ruled notebook highlights.
          </p>
        </div>
        <div className="flex gap-2">
          <a href="/?cmsPreview=1#journey" target="_blank" rel="noopener noreferrer" className="cms-btn cms-btn-secondary">
            <ExternalLink className="w-4 h-4" /> Preview 3D Journey
          </a>
          <button
            type="button"
            onClick={() =>
              setEditing({
                title: '',
                subtitle: '',
                short_desc: '',
                summary: '',
                date_label: '',
                location: 'PVPIT Pune',
                highlights: [],
                tags: [],
                image_url: '',
                doc_url: '',
                icon_name: 'layers',
                accent_hex: '#ED171F',
                section_href: '#journey',
                section_label: 'Explore Section',
                isFeatured: false,
                status: 'published'
              })
            }
            className="cms-btn cms-btn-primary"
          >
            <Plus className="w-4 h-4" /> Add Milestone Step
          </button>
        </div>
      </div>

      <div className="space-y-2.5">
        {milestones.map((m, idx) => (
          <div key={m.id} className="cms-card p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0 flex-1">
              <div
                className="w-9 h-9 rounded-md font-display font-bold text-sm grid place-items-center shrink-0 border border-white/15"
                style={{ backgroundColor: m.accent_hex || '#ED171F', color: m.accent_hex === '#B8C4D1' ? '#151515' : '#FFFFFF' }}
              >
                {String(idx + 1).padStart(2, '0')}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-sm text-[#F5F7FA]">{m.title}</h3>
                  <span className="text-xs text-[#9AA2AE]">{m.subtitle}</span>
                  <span
                    className={`text-[11px] font-semibold uppercase ${
                      m.status === 'published' ? 'text-emerald-400' : 'text-amber-300'
                    }`}
                  >
                    {m.status}
                  </span>
                </div>
                <p className="text-xs text-[#9AA2AE] mt-1 truncate max-w-2xl">{m.short_desc}</p>
                <p className="text-[11px] text-[#9AA2AE] mt-0.5">
                  {m.date_label || 'Milestone'} &middot; {m.location || 'India'} &middot; {(m.highlights || []).length} highlights
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => moveMilestone(idx, -1)}
                className="cms-btn cms-btn-secondary p-2"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={idx === milestones.length - 1}
                onClick={() => moveMilestone(idx, 1)}
                className="cms-btn cms-btn-secondary p-2"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button type="button" onClick={() => setEditing({ ...m })} className="cms-btn cms-btn-primary">
                <Edit3 className="w-3.5 h-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={async () => {
                  await apiRequest(`/api/admin/milestones/${m.id}`, { method: 'DELETE' });
                  await onRefresh();
                  onNotify(`Deleted milestone "${m.title}".`);
                }}
                className="cms-btn cms-btn-danger p-2"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form
            onSubmit={saveMilestone}
            className="cms-card w-full max-w-3xl p-6 space-y-4 max-h-[92vh] overflow-y-auto border border-white/15"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-lg uppercase flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#DC263B]" />
                {editing.id ? `Edit 3D Step: ${editing.title}` : 'New 3D Journey Step'}
              </h3>
              <button type="button" onClick={() => setEditing(null)} className="text-[#9AA2AE] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Milestone Title *</label>
                <input
                  className="cms-input"
                  value={editing.title || ''}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Subtitle</label>
                <input
                  className="cms-input"
                  value={editing.subtitle || ''}
                  onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Date / Period</label>
                <input
                  className="cms-input"
                  value={editing.date_label || ''}
                  onChange={(e) => setEditing({ ...editing, date_label: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Location / Organization</label>
                <input
                  className="cms-input"
                  value={editing.location || ''}
                  onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Short Plaque Tagline (shown on 3D monolith)</label>
              <input
                className="cms-input"
                value={editing.short_desc || ''}
                onChange={(e) => setEditing({ ...editing, short_desc: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Drawer Summary</label>
              <textarea
                className="cms-textarea min-h-[80px]"
                value={editing.summary || ''}
                onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Key Highlights (one per line)</label>
                <textarea
                  className="cms-textarea min-h-[85px] text-xs"
                  value={(editing.highlights || []).join('\n')}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      highlights: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean)
                    })
                  }
                />
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-[#CBD2DC] mb-1">Meta Tags (comma-separated)</label>
                  <input
                    className="cms-input text-xs"
                    value={(editing.tags || []).join(', ')}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        tags: e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                      })
                    }
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs text-[#CBD2DC] mb-1">3D Platform Accent</label>
                    <select
                      className="cms-select text-xs"
                      value={editing.accent_hex || '#ED171F'}
                      onChange={(e) => setEditing({ ...editing, accent_hex: e.target.value })}
                    >
                      <option value="#ED171F">Crimson Red (#ED171F)</option>
                      <option value="#B8C4D1">Steel Blue (#B8C4D1)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#CBD2DC] mb-1">Status</label>
                    <select
                      className="cms-select text-xs"
                      value={editing.status || 'published'}
                      onChange={(e) =>
                        setEditing({ ...editing, status: e.target.value === 'draft' ? 'draft' : 'published' })
                      }
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Drawer Image (optional)</label>
                <div className="flex gap-2">
                  <input
                    className="cms-input text-xs"
                    value={editing.image_url || ''}
                    onChange={(e) => setEditing({ ...editing, image_url: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => onPickMedia('general', (url) => setEditing({ ...editing, image_url: url }))}
                    className="cms-btn cms-btn-secondary shrink-0"
                  >
                    <ImageIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Section Target Link &amp; CTA Label</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    className="cms-input text-xs"
                    placeholder="#projects"
                    value={editing.section_href || ''}
                    onChange={(e) => setEditing({ ...editing, section_href: e.target.value })}
                  />
                  <input
                    className="cms-input text-xs"
                    placeholder="Explore Section"
                    value={editing.section_label || ''}
                    onChange={(e) => setEditing({ ...editing, section_label: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-white/10">
              <button type="button" onClick={() => setEditing(null)} className="cms-btn cms-btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="cms-btn cms-btn-primary">
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Milestone'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
