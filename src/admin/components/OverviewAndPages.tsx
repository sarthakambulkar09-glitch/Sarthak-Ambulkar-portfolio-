import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Award,
  Briefcase,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  FilePlus2,
  FolderGit2,
  History,
  Image as ImageIcon,
  Layers,
  RotateCcw,
  Save,
  Sparkles,
  UploadCloud
} from 'lucide-react';
import { apiRequest, ApiError, formatDateTime } from '../api';
import type {
  AdminOverviewData,
  AdminSectionId,
  PageItem,
  RevisionItem
} from '../types';

/* ============================================================================
   SECTION 01: DASHBOARD OVERVIEW
   ============================================================================ */
interface OverviewProps {
  overview: AdminOverviewData | null;
  onNavigate: (sec: AdminSectionId) => void;
  onOpenPublish: () => void;
}

export const OverviewPanel: React.FC<OverviewProps> = ({ overview, onNavigate, onOpenPublish }) => {
  const counts = overview?.counts;
  const cards = [
    { label: 'Total Projects', value: counts?.totalProjects ?? 0, sub: 'All portfolio builds', sec: 'projects' as AdminSectionId },
    { label: 'Published Projects', value: counts?.publishedProjects ?? 0, sub: 'Live on public site', sec: 'projects' as AdminSectionId, accent: true },
    { label: 'Draft Projects', value: counts?.draftProjects ?? 0, sub: 'Staged in workspace', sec: 'projects' as AdminSectionId },
    { label: 'Total Skills', value: counts?.totalSkills ?? 0, sub: 'Core & learning items', sec: 'skills' as AdminSectionId },
    { label: 'Certifications', value: counts?.totalCertifications ?? 0, sub: 'Verified credentials', sec: 'certifications' as AdminSectionId },
    { label: 'Journey Milestones', value: counts?.totalMilestones ?? 0, sub: '3D staircase steps', sec: 'journey' as AdminSectionId },
    { label: 'Experience Entries', value: counts?.totalExperience ?? 0, sub: 'Roles & internships', sec: 'experience' as AdminSectionId },
    { label: 'Media Assets', value: counts?.totalMedia ?? 0, sub: 'Images, PDFs & fonts', sec: 'media' as AdminSectionId }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl uppercase tracking-wide text-[#F5F7FA]">Dashboard Overview</h2>
          <p className="text-sm text-[#9AA2AE]">
            Live snapshot of your portfolio database, publication state, and recent CMS actions.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <a href="/?cmsPreview=1" target="_blank" rel="noopener noreferrer" className="cms-btn cms-btn-secondary">
            <ExternalLink className="w-4 h-4" />
            Preview Live Draft
          </a>
          <button type="button" onClick={onOpenPublish} className="cms-btn cms-btn-primary">
            <UploadCloud className="w-4 h-4" />
            Publish Changes (v{(overview?.publishedVersion || 1) + 1})
          </button>
        </div>
      </div>

      {/* Live Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        {cards.map((c) => (
          <button
            key={c.label}
            type="button"
            onClick={() => onNavigate(c.sec)}
            className="cms-card p-4 text-left hover:border-[#DC263B]/60 transition-colors"
          >
            <p className="text-xs font-medium text-[#9AA2AE]">{c.label}</p>
            <p className={`mt-1.5 text-3xl font-display font-bold tabular-nums ${c.accent ? 'text-[#DC263B]' : 'text-[#F5F7FA]'}`}>
              {c.value}
            </p>
            <p className="text-[11px] text-[#9AA2AE] mt-1">{c.sub}</p>
          </button>
        ))}
      </div>

      {/* Status + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="cms-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base uppercase tracking-wide">Publication Status</h3>
            <span className="text-xs font-mono-code text-[#DC263B]">v{overview?.publishedVersion ?? 1}</span>
          </div>
          <div className="cms-subcard p-3.5 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#9AA2AE]">Last Content Update</span>
              <span className="text-[#F5F7FA] tabular-nums">{formatDateTime(overview?.lastContentUpdate)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#9AA2AE]">Last Published</span>
              <span className="text-[#F5F7FA] tabular-nums">{formatDateTime(overview?.publishedAt)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#9AA2AE]">Published By</span>
              <span className="text-[#F5F7FA] truncate max-w-[170px]">{overview?.publishedBy || 'system'}</span>
            </div>
          </div>

          <h4 className="text-xs font-semibold uppercase tracking-wider text-[#9AA2AE] pt-1">Quick Actions</h4>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => onNavigate('projects')} className="cms-btn cms-btn-secondary justify-start">
              <FolderGit2 className="w-3.5 h-3.5 text-[#DC263B]" /> Add Project
            </button>
            <button type="button" onClick={() => onNavigate('journey')} className="cms-btn cms-btn-secondary justify-start">
              <Layers className="w-3.5 h-3.5 text-[#DC263B]" /> Edit 3D Journey
            </button>
            <button type="button" onClick={() => onNavigate('skills')} className="cms-btn cms-btn-secondary justify-start">
              <Sparkles className="w-3.5 h-3.5 text-[#DC263B]" /> Manage Skills
            </button>
            <button type="button" onClick={() => onNavigate('certifications')} className="cms-btn cms-btn-secondary justify-start">
              <Award className="w-3.5 h-3.5 text-[#DC263B]" /> Add Certificate
            </button>
            <button type="button" onClick={() => onNavigate('experience')} className="cms-btn cms-btn-secondary justify-start">
              <Briefcase className="w-3.5 h-3.5 text-[#DC263B]" /> Experience
            </button>
            <button type="button" onClick={() => onNavigate('about')} className="cms-btn cms-btn-secondary justify-start">
              <FilePlus2 className="w-3.5 h-3.5 text-[#DC263B]" /> Edit About Me
            </button>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="cms-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-3.5">
            <h3 className="font-display text-base uppercase tracking-wide flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#DC263B]" />
              Recent Activity
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="text-xs text-[#9AA2AE] hover:text-[#F5F7FA]"
            >
              View Full Audit Log &rarr;
            </button>
          </div>
          <div className="divide-y divide-white/5 max-h-[320px] overflow-y-auto pr-1">
            {(overview?.recentActivity || []).slice(0, 10).map((act) => (
              <div key={act.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <span className="font-mono-code font-semibold text-[#F5F7FA]">{act.action}</span>
                  {act.entity_type && (
                    <span className="text-[#9AA2AE] ml-2">
                      {act.entity_type} {act.entity_id ? `#${act.entity_id}` : ''}
                    </span>
                  )}
                  <p className="text-[11px] text-[#9AA2AE] truncate">{act.actor_email}</p>
                </div>
                <span className="text-[11px] text-[#9AA2AE] shrink-0 tabular-nums">
                  {formatDateTime(act.created_at)}
                </span>
              </div>
            ))}
            {(!overview?.recentActivity || overview.recentActivity.length === 0) && (
              <p className="text-xs text-[#9AA2AE] py-8 text-center">No recent administrative events recorded yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   SECTION 14: PAGES & SECTIONS MANAGER (ALL 10 PORTFOLIO SECTIONS)
   ============================================================================ */
interface PagesPanelProps {
  pages: PageItem[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
  onPickMedia: (folder: string, cb: (url: string) => void) => void;
}

export const PagesPanel: React.FC<PagesPanelProps> = ({ pages, onRefresh, onNotify, onPickMedia }) => {
  const [editing, setEditing] = useState<PageItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const movePage = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= pages.length) return;
    const copy = [...pages];
    const [removed] = copy.splice(idx, 1);
    copy.splice(target, 0, removed);
    try {
      await apiRequest('/api/admin/pages/reorder/all', {
        method: 'PUT',
        body: JSON.stringify({ ids: copy.map((p) => p.id) })
      });
      await onRefresh();
      onNotify('Portfolio section order updated.');
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Reorder failed.');
    }
  };

  const quickToggleVisibility = async (page: PageItem) => {
    try {
      await apiRequest(`/api/admin/pages/${page.id}`, {
        method: 'PUT',
        body: JSON.stringify({ ...page, isVisible: !page.isVisible })
      });
      await onRefresh();
      onNotify(`${page.title} ${!page.isVisible ? 'shown' : 'hidden'} in portfolio.`);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Update failed.');
    }
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setErr('');
    try {
      await apiRequest(`/api/admin/pages/${editing.id}`, {
        method: 'PUT',
        body: JSON.stringify(editing)
      });
      await onRefresh();
      setEditing(null);
      onNotify(`Saved section "${editing.title}".`);
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl uppercase tracking-wide">Pages &amp; Sections Manager</h2>
        <p className="text-sm text-[#9AA2AE]">
          Control all 10 portfolio sections — headings, descriptions, images, order, and visibility toggles.
        </p>
      </div>

      {err && (
        <div className="rounded border border-[#DC263B]/50 bg-[#DC263B]/10 px-3.5 py-2 text-xs text-[#FFB3BB]">
          {err}
        </div>
      )}

      <div className="space-y-2.5">
        {pages.map((p, idx) => (
          <div key={p.id} className="cms-card p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2.5">
                <span className="font-mono-code text-xs text-[#9AA2AE] w-6">#{idx + 1}</span>
                <h3 className="font-semibold text-sm text-[#F5F7FA]">{p.title}</h3>
                <span className="text-[11px] font-mono-code text-[#9AA2AE]">/{p.slug}</span>
                {p.isFeatured && <span className="text-[11px] text-[#DC263B] font-semibold">Featured</span>}
                <span className="text-[11px] text-[#9AA2AE]">({p.status})</span>
              </div>
              <p className="text-xs text-[#9AA2AE] mt-1 truncate max-w-2xl">{p.description}</p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => movePage(idx, -1)}
                disabled={idx === 0}
                className="cms-btn cms-btn-secondary p-2"
                title="Move Up"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => movePage(idx, 1)}
                disabled={idx === pages.length - 1}
                className="cms-btn cms-btn-secondary p-2"
                title="Move Down"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => quickToggleVisibility(p)}
                className={`cms-btn px-2.5 py-1.5 text-xs ${p.isVisible ? 'cms-btn-secondary' : 'cms-btn-danger'}`}
              >
                {p.isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                {p.isVisible ? 'Visible' : 'Hidden'}
              </button>
              <button type="button" onClick={() => setEditing({ ...p })} className="cms-btn cms-btn-primary">
                Edit Section
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <form onSubmit={saveEdit} className="cms-card w-full max-w-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto border border-white/15">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-lg uppercase">Edit Section: {editing.title}</h3>
              <button type="button" onClick={() => setEditing(null)} className="text-xs text-[#9AA2AE] hover:text-white">
                Close
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-[#CBD2DC] mb-1">Section Title</label>
                <input
                  className="cms-input"
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#CBD2DC] mb-1">Navigation Label</label>
                <input
                  className="cms-input"
                  value={editing.nav_label}
                  onChange={(e) => setEditing({ ...editing, nav_label: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#CBD2DC] mb-1">Main Heading</label>
                <input
                  className="cms-input"
                  value={editing.hero_title}
                  onChange={(e) => setEditing({ ...editing, hero_title: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#CBD2DC] mb-1">Subtitle / Kicker</label>
                <input
                  className="cms-input"
                  value={editing.hero_subtitle}
                  onChange={(e) => setEditing({ ...editing, hero_subtitle: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#CBD2DC] mb-1">Section Description</label>
              <textarea
                className="cms-textarea min-h-[90px]"
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-[#CBD2DC] mb-1">Primary Button Label</label>
                <input
                  className="cms-input"
                  value={editing.cta_label}
                  onChange={(e) => setEditing({ ...editing, cta_label: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#CBD2DC] mb-1">Button Target URL / #Anchor</label>
                <input
                  className="cms-input"
                  value={editing.cta_href}
                  onChange={(e) => setEditing({ ...editing, cta_href: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#CBD2DC] mb-1">Section Image URL</label>
              <div className="flex gap-2">
                <input
                  className="cms-input flex-1"
                  value={editing.hero_image}
                  onChange={(e) => setEditing({ ...editing, hero_image: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => onPickMedia('general', (url) => setEditing({ ...editing, hero_image: url }))}
                  className="cms-btn cms-btn-secondary shrink-0"
                >
                  <ImageIcon className="w-4 h-4" /> Browse
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-5 pt-1">
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.isVisible}
                  onChange={(e) => setEditing({ ...editing, isVisible: e.target.checked })}
                  className="accent-[#DC263B]"
                />
                Show section on public portfolio
              </label>
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.isFeatured}
                  onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })}
                  className="accent-[#DC263B]"
                />
                Featured section
              </label>
              <select
                className="cms-select w-auto"
                value={editing.status}
                onChange={(e) => setEditing({ ...editing, status: e.target.value === 'draft' ? 'draft' : 'published' })}
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-white/10">
              <button type="button" onClick={() => setEditing(null)} className="cms-btn cms-btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="cms-btn cms-btn-primary">
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Section'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   SECTION 18: REVISION HISTORY & ROLLBACK
   ============================================================================ */
interface RevisionsPanelProps {
  revisions: RevisionItem[];
  publishedVersion: number;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
  onOpenPublish: () => void;
}

export const RevisionsPanel: React.FC<RevisionsPanelProps> = ({
  revisions,
  publishedVersion,
  onRefresh,
  onNotify,
  onOpenPublish
}) => {
  const [confirmRev, setConfirmRev] = useState<RevisionItem | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const handleRestore = async () => {
    if (!confirmRev) return;
    setBusy(true);
    setErr('');
    try {
      await apiRequest(`/api/admin/revisions/${confirmRev.id}/restore`, {
        method: 'POST',
        body: JSON.stringify({ alsoPublish: true })
      });
      await onRefresh();
      onNotify(`Restored and published snapshot from v${confirmRev.version_num}.`);
      setConfirmRev(null);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Rollback failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl uppercase tracking-wide">Revision History &amp; Rollback</h2>
          <p className="text-sm text-[#9AA2AE]">
            Every published snapshot is versioned and stored in SQLite for instant one-click rollback.
          </p>
        </div>
        <div className="flex gap-2.5">
          <a href="/?cmsPreview=1" target="_blank" rel="noopener noreferrer" className="cms-btn cms-btn-secondary">
            <ExternalLink className="w-4 h-4" /> Preview Live Draft
          </a>
          <button type="button" onClick={onOpenPublish} className="cms-btn cms-btn-primary">
            <UploadCloud className="w-4 h-4" /> Publish New Version
          </button>
        </div>
      </div>

      {err && (
        <div className="rounded border border-[#DC263B]/50 bg-[#DC263B]/10 px-3.5 py-2 text-xs text-[#FFB3BB]">
          {err}
        </div>
      )}

      <div className="cms-card divide-y divide-white/10">
        {revisions.map((rev) => {
          const isCurrent = rev.version_num === publishedVersion;
          return (
            <div key={rev.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="font-mono-code text-xs font-bold text-[#DC263B]">v{rev.version_num}</span>
                  <span className="text-sm font-semibold text-[#F5F7FA]">{rev.summary}</span>
                  {isCurrent && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Currently Live
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#9AA2AE] mt-1">
                  Published by {rev.actor_email} &middot; {formatDateTime(rev.created_at)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setConfirmRev(rev)}
                className="cms-btn cms-btn-secondary"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Restore This Version
              </button>
            </div>
          );
        })}
        {revisions.length === 0 && (
          <div className="p-8 text-center text-sm text-[#9AA2AE]">
            <History className="w-7 h-7 mx-auto mb-2 opacity-50" />
            No revisions published yet.
          </div>
        )}
      </div>

      {confirmRev && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="cms-card w-full max-w-md p-6 space-y-4 border border-white/15">
            <h3 className="font-display text-lg uppercase">Confirm Snapshot Rollback</h3>
            <p className="text-xs text-[#CBD2DC] leading-relaxed">
              Restore your portfolio draft and live site to <strong>v{confirmRev.version_num}</strong> (
              {confirmRev.summary})? Your current state will remain recoverable as a previous version in history.
            </p>
            <div className="flex justify-end gap-2.5">
              <button type="button" onClick={() => setConfirmRev(null)} className="cms-btn cms-btn-secondary">
                Cancel
              </button>
              <button type="button" disabled={busy} onClick={handleRestore} className="cms-btn cms-btn-primary">
                <RotateCcw className="w-4 h-4" />
                {busy ? 'Restoring...' : 'Confirm & Restore'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
