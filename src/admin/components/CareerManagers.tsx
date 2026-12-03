import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Award,
  Briefcase,
  Edit3,
  FileText,
  GraduationCap,
  Image as ImageIcon,
  Plus,
  Save,
  Star,
  Trash2,
  X
} from 'lucide-react';
import { apiRequest, ApiError } from '../api';
import type {
  AchievementItem,
  CertificationItem,
  ContactSettings,
  EducationItem,
  ExperienceItem,
  SocialLinkItem
} from '../types';

/* ============================================================================
   SECTION 06: EXPERIENCE MANAGER
   ============================================================================ */
interface ExperiencePanelProps {
  items: ExperienceItem[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
  onPickMedia: (folder: string, cb: (url: string) => void) => void;
}

export const ExperiencePanel: React.FC<ExperiencePanelProps> = ({ items, onRefresh, onNotify, onPickMedia }) => {
  const [editing, setEditing] = useState<Partial<ExperienceItem> | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setErr('');
    try {
      if (editing.id) {
        await apiRequest(`/api/admin/experience/${editing.id}`, { method: 'PUT', body: JSON.stringify(editing) });
        onNotify(`Updated experience "${editing.role}".`);
      } else {
        await apiRequest('/api/admin/experience', { method: 'POST', body: JSON.stringify(editing) });
        onNotify(`Added experience "${editing.role}".`);
      }
      await onRefresh();
      setEditing(null);
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to save experience entry.');
    } finally {
      setSaving(false);
    }
  };

  const move = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [rem] = copy.splice(idx, 1);
    copy.splice(target, 0, rem);
    setErr('');
    try {
      await apiRequest('/api/admin/experience/reorder', {
        method: 'PUT',
        body: JSON.stringify({ ids: copy.map((i) => i.id) })
      });
      await onRefresh();
      onNotify('Experience order updated.');
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to reorder experience entries.');
    }
  };

  const remove = async (item: ExperienceItem) => {
    setErr('');
    try {
      await apiRequest(`/api/admin/experience/${item.id}`, { method: 'DELETE' });
      await onRefresh();
      onNotify(`Deleted "${item.role}".`);
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to delete experience entry.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl uppercase tracking-wide">Experience Manager</h2>
          <p className="text-sm text-[#9AA2AE]">Manage roles, internships, organizations, dates, and responsibilities.</p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              role: '',
              organization: '',
              date_range: '',
              location: '',
              description: '',
              responsibilities: [],
              image_url: '',
              link_url: '',
              status: 'published'
            })
          }
          className="cms-btn cms-btn-primary"
        >
          <Plus className="w-4 h-4" /> Add Experience
        </button>
      </div>

      {err && <div className="rounded border border-[#DC263B]/50 bg-[#DC263B]/10 p-3 text-xs text-[#FFB3BB]">{err}</div>}

      <div className="space-y-2.5">
        {items.map((item, idx) => (
          <div key={item.id} className="cms-card p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#DC263B]" />
                <h3 className="font-semibold text-sm">{item.role}</h3>
                <span className="text-xs text-[#9AA2AE]">&middot; {item.organization}</span>
                <span className={`text-[11px] uppercase font-semibold ${item.status === 'published' ? 'text-emerald-400' : 'text-amber-300'}`}>
                  {item.status}
                </span>
              </div>
              <p className="text-xs text-[#9AA2AE] mt-1">
                {item.date_range} &middot; {item.location}
              </p>
              <p className="text-xs text-[#CBD2DC] mt-1 line-clamp-1">{item.description}</p>
            </div>
            <div className="flex items-center gap-1.5">
              <button type="button" disabled={idx === 0} onClick={() => move(idx, -1)} className="cms-btn cms-btn-secondary p-2">
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={idx === items.length - 1}
                onClick={() => move(idx, 1)}
                className="cms-btn cms-btn-secondary p-2"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button type="button" onClick={() => setEditing({ ...item })} className="cms-btn cms-btn-primary">
                <Edit3 className="w-3.5 h-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => remove(item)}
                className="cms-btn cms-btn-danger p-2"
                title="Delete"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form onSubmit={save} className="cms-card w-full max-w-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto border border-white/15">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-lg uppercase">{editing.id ? 'Edit Experience' : 'Add Experience'}</h3>
              <button type="button" onClick={() => setEditing(null)} className="text-[#9AA2AE] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Role / Title *</label>
                <input
                  className="cms-input"
                  value={editing.role || ''}
                  onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Organization</label>
                <input
                  className="cms-input"
                  value={editing.organization || ''}
                  onChange={(e) => setEditing({ ...editing, organization: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Dates</label>
                <input
                  className="cms-input"
                  value={editing.date_range || ''}
                  onChange={(e) => setEditing({ ...editing, date_range: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Location</label>
                <input
                  className="cms-input"
                  value={editing.location || ''}
                  onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Summary Description</label>
              <textarea
                className="cms-textarea min-h-[75px]"
                value={editing.description || ''}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Key Responsibilities (one per line)</label>
              <textarea
                className="cms-textarea min-h-[85px] text-xs"
                value={(editing.responsibilities || []).join('\n')}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    responsibilities: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean)
                  })
                }
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">External Link</label>
                <input
                  className="cms-input text-xs"
                  value={editing.link_url || ''}
                  onChange={(e) => setEditing({ ...editing, link_url: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Logo / Photo</label>
                <div className="flex gap-1.5">
                  <input
                    className="cms-input text-xs"
                    value={editing.image_url || ''}
                    onChange={(e) => setEditing({ ...editing, image_url: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => onPickMedia('general', (url) => setEditing({ ...editing, image_url: url }))}
                    className="cms-btn cms-btn-secondary px-2"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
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
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-white/10">
              <button type="button" onClick={() => setEditing(null)} className="cms-btn cms-btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="cms-btn cms-btn-primary">
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Experience'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   SECTION 07: ACHIEVEMENTS MANAGER
   ============================================================================ */
interface AchievementsPanelProps {
  items: AchievementItem[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
  onPickMedia: (folder: string, cb: (url: string) => void) => void;
}

export const AchievementsPanel: React.FC<AchievementsPanelProps> = ({ items, onRefresh, onNotify, onPickMedia }) => {
  const [editing, setEditing] = useState<Partial<AchievementItem> | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setErr('');
    try {
      if (editing.id) {
        await apiRequest(`/api/admin/achievements/${editing.id}`, { method: 'PUT', body: JSON.stringify(editing) });
        onNotify(`Updated achievement "${editing.title}".`);
      } else {
        await apiRequest('/api/admin/achievements', { method: 'POST', body: JSON.stringify(editing) });
        onNotify(`Added achievement "${editing.title}".`);
      }
      await onRefresh();
      setEditing(null);
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to save achievement.');
    } finally {
      setSaving(false);
    }
  };

  const move = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [rem] = copy.splice(idx, 1);
    copy.splice(target, 0, rem);
    setErr('');
    try {
      await apiRequest('/api/admin/achievements/reorder', {
        method: 'PUT',
        body: JSON.stringify({ ids: copy.map((i) => i.id) })
      });
      await onRefresh();
      onNotify('Achievements order updated.');
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to reorder achievements.');
    }
  };

  const remove = async (item: AchievementItem) => {
    setErr('');
    try {
      await apiRequest(`/api/admin/achievements/${item.id}`, { method: 'DELETE' });
      await onRefresh();
      onNotify(`Deleted achievement "${item.title}".`);
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to delete achievement.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl uppercase tracking-wide">Achievements Manager</h2>
          <p className="text-sm text-[#9AA2AE]">Document authentic milestones, hackathons, honors, and technical accomplishments.</p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title: '',
              category: 'Technical Milestone',
              issuer_or_event: '',
              date_label: '',
              description: '',
              link_url: '',
              image_url: '',
              isFeatured: true,
              status: 'published'
            })
          }
          className="cms-btn cms-btn-primary"
        >
          <Plus className="w-4 h-4" /> Add Achievement
        </button>
      </div>

      {err && <div className="rounded border border-[#DC263B]/50 bg-[#DC263B]/10 p-3 text-xs text-[#FFB3BB]">{err}</div>}

      <div className="space-y-2.5">
        {items.map((item, idx) => (
          <div key={item.id} className="cms-card p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-sm">{item.title}</h3>
                {item.isFeatured && <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />}
                <span className="text-xs text-[#9AA2AE]">{item.category}</span>
                <span className={`text-[11px] uppercase font-semibold ${item.status === 'published' ? 'text-emerald-400' : 'text-amber-300'}`}>
                  {item.status}
                </span>
              </div>
              <p className="text-xs text-[#9AA2AE] mt-1">
                {item.issuer_or_event} &middot; {item.date_label}
              </p>
              <p className="text-xs text-[#CBD2DC] mt-1 line-clamp-1">{item.description}</p>
            </div>
            <div className="flex gap-1.5">
              <button type="button" disabled={idx === 0} onClick={() => move(idx, -1)} className="cms-btn cms-btn-secondary p-2" title="Move Up">
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button type="button" disabled={idx === items.length - 1} onClick={() => move(idx, 1)} className="cms-btn cms-btn-secondary p-2" title="Move Down">
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button type="button" onClick={() => setEditing({ ...item })} className="cms-btn cms-btn-primary">
                <Edit3 className="w-3.5 h-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => remove(item)}
                className="cms-btn cms-btn-danger p-2"
                title="Delete"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form onSubmit={save} className="cms-card w-full max-w-xl p-6 space-y-4 border border-white/15">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-lg uppercase">{editing.id ? 'Edit Achievement' : 'Add Achievement'}</h3>
              <button type="button" onClick={() => setEditing(null)} className="text-[#9AA2AE] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs text-[#CBD2DC] mb-1">Achievement Title *</label>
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
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Event / Organization</label>
                <input
                  className="cms-input"
                  value={editing.issuer_or_event || ''}
                  onChange={(e) => setEditing({ ...editing, issuer_or_event: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Date</label>
                <input
                  className="cms-input"
                  value={editing.date_label || ''}
                  onChange={(e) => setEditing({ ...editing, date_label: e.target.value })}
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
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Description</label>
              <textarea
                className="cms-textarea min-h-[85px]"
                value={editing.description || ''}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Proof / Link URL</label>
                <input
                  className="cms-input text-xs"
                  value={editing.link_url || ''}
                  onChange={(e) => setEditing({ ...editing, link_url: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Badge / Photo</label>
                <div className="flex gap-2">
                  <input
                    className="cms-input text-xs"
                    value={editing.image_url || ''}
                    onChange={(e) => setEditing({ ...editing, image_url: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => onPickMedia('general', (url) => setEditing({ ...editing, image_url: url }))}
                    className="cms-btn cms-btn-secondary px-2.5"
                  >
                    <ImageIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editing.isFeatured)}
                onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })}
                className="accent-[#DC263B]"
              />
              Featured achievement
            </label>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-white/10">
              <button type="button" onClick={() => setEditing(null)} className="cms-btn cms-btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="cms-btn cms-btn-primary">
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Achievement'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   SECTION 08: CERTIFICATIONS MANAGER
   ============================================================================ */
interface CertificationsPanelProps {
  items: CertificationItem[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
  onPickMedia: (folder: string, cb: (url: string) => void) => void;
}

export const CertificationsPanel: React.FC<CertificationsPanelProps> = ({
  items,
  onRefresh,
  onNotify,
  onPickMedia
}) => {
  const [editing, setEditing] = useState<Partial<CertificationItem> | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setErr('');
    try {
      if (editing.id) {
        await apiRequest(`/api/admin/certifications/${editing.id}`, { method: 'PUT', body: JSON.stringify(editing) });
        onNotify(`Updated certificate "${editing.name}".`);
      } else {
        await apiRequest('/api/admin/certifications', { method: 'POST', body: JSON.stringify(editing) });
        onNotify(`Added certificate "${editing.name}".`);
      }
      await onRefresh();
      setEditing(null);
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to save certification.');
    } finally {
      setSaving(false);
    }
  };

  const move = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [rem] = copy.splice(idx, 1);
    copy.splice(target, 0, rem);
    setErr('');
    try {
      await apiRequest('/api/admin/certifications/reorder', {
        method: 'PUT',
        body: JSON.stringify({ ids: copy.map((i) => i.id) })
      });
      await onRefresh();
      onNotify('Certifications order updated.');
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to reorder certifications.');
    }
  };

  const remove = async (cert: CertificationItem) => {
    setErr('');
    try {
      await apiRequest(`/api/admin/certifications/${cert.id}`, { method: 'DELETE' });
      await onRefresh();
      onNotify(`Deleted certification "${cert.name}".`);
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to delete certification.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl uppercase tracking-wide">Certifications Manager</h2>
          <p className="text-sm text-[#9AA2AE]">
            Upload PDF or image certificates, manage issuing organizations, credential IDs, and verification links.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              name: '',
              organization: '',
              issue_date: '',
              credential_id: '',
              verify_url: '',
              media_url: '',
              description: '',
              status: 'published'
            })
          }
          className="cms-btn cms-btn-primary"
        >
          <Plus className="w-4 h-4" /> Add Certification
        </button>
      </div>

      {err && <div className="rounded border border-[#DC263B]/50 bg-[#DC263B]/10 p-3 text-xs text-[#FFB3BB]">{err}</div>}

      <div className="space-y-2.5">
        {items.map((cert, idx) => (
          <div key={cert.id} className="cms-card p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <Award className="w-4 h-4 text-[#DC263B]" />
                <h3 className="font-semibold text-sm">{cert.name}</h3>
                <span className={`text-[11px] uppercase font-semibold ${cert.status === 'published' ? 'text-emerald-400' : 'text-amber-300'}`}>
                  {cert.status}
                </span>
              </div>
              <p className="text-xs text-[#9AA2AE] mt-1">
                {cert.organization} &middot; {cert.issue_date} {cert.credential_id ? `· ID: ${cert.credential_id}` : ''}
              </p>
              <p className="text-xs text-[#CBD2DC] mt-1 line-clamp-1">{cert.description}</p>
            </div>
            <div className="flex items-center gap-1.5">
              {cert.media_url && (
                <a href={cert.media_url} target="_blank" rel="noopener noreferrer" className="cms-btn cms-btn-secondary">
                  <FileText className="w-3.5 h-3.5" /> View File
                </a>
              )}
              <button type="button" disabled={idx === 0} onClick={() => move(idx, -1)} className="cms-btn cms-btn-secondary p-2" title="Move Up">
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button type="button" disabled={idx === items.length - 1} onClick={() => move(idx, 1)} className="cms-btn cms-btn-secondary p-2" title="Move Down">
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button type="button" onClick={() => setEditing({ ...cert })} className="cms-btn cms-btn-primary">
                <Edit3 className="w-3.5 h-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => remove(cert)}
                className="cms-btn cms-btn-danger p-2"
                title="Delete"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form onSubmit={save} className="cms-card w-full max-w-xl p-6 space-y-4 border border-white/15">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-lg uppercase">{editing.id ? 'Edit Certification' : 'Add Certification'}</h3>
              <button type="button" onClick={() => setEditing(null)} className="text-[#9AA2AE] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs text-[#CBD2DC] mb-1">Certificate Name *</label>
                <input
                  className="cms-input"
                  value={editing.name || ''}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Issuing Organization</label>
                <input
                  className="cms-input"
                  value={editing.organization || ''}
                  onChange={(e) => setEditing({ ...editing, organization: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Issue Date</label>
                <input
                  className="cms-input"
                  value={editing.issue_date || ''}
                  onChange={(e) => setEditing({ ...editing, issue_date: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Credential ID</label>
                <input
                  className="cms-input font-mono-code text-xs"
                  value={editing.credential_id || ''}
                  onChange={(e) => setEditing({ ...editing, credential_id: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Verification URL</label>
                <input
                  className="cms-input text-xs"
                  value={editing.verify_url || ''}
                  onChange={(e) => setEditing({ ...editing, verify_url: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Certificate File (Image or PDF)</label>
              <div className="flex gap-2">
                <input
                  className="cms-input text-xs"
                  value={editing.media_url || ''}
                  onChange={(e) => setEditing({ ...editing, media_url: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => onPickMedia('certifications', (url) => setEditing({ ...editing, media_url: url }))}
                  className="cms-btn cms-btn-secondary shrink-0"
                >
                  <FileText className="w-4 h-4" /> Browse / Upload
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Description</label>
              <textarea
                className="cms-textarea min-h-[75px]"
                value={editing.description || ''}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-white/10">
              <select
                className="cms-select w-auto"
                value={editing.status || 'published'}
                onChange={(e) =>
                  setEditing({ ...editing, status: e.target.value === 'draft' ? 'draft' : 'published' })
                }
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
              <div className="flex gap-2">
                <button type="button" onClick={() => setEditing(null)} className="cms-btn cms-btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="cms-btn cms-btn-primary">
                  <Save className="w-4 h-4" />
                  {saving ? 'Saving...' : 'Save Certification'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   SECTION 09: EDUCATION MANAGER
   ============================================================================ */
interface EducationPanelProps {
  items: EducationItem[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
  onPickMedia: (folder: string, cb: (url: string) => void) => void;
}

export const EducationPanel: React.FC<EducationPanelProps> = ({ items, onRefresh, onNotify, onPickMedia }) => {
  const [editing, setEditing] = useState<Partial<EducationItem> | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setErr('');
    try {
      if (editing.id) {
        await apiRequest(`/api/admin/education/${editing.id}`, { method: 'PUT', body: JSON.stringify(editing) });
        onNotify('Updated education entry.');
      } else {
        await apiRequest('/api/admin/education', { method: 'POST', body: JSON.stringify(editing) });
        onNotify('Added education entry.');
      }
      await onRefresh();
      setEditing(null);
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to save education record.');
    } finally {
      setSaving(false);
    }
  };

  const move = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [rem] = copy.splice(idx, 1);
    copy.splice(target, 0, rem);
    setErr('');
    try {
      await apiRequest('/api/admin/education/reorder', {
        method: 'PUT',
        body: JSON.stringify({ ids: copy.map((i) => i.id) })
      });
      await onRefresh();
      onNotify('Education order updated.');
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to reorder education records.');
    }
  };

  const remove = async (ed: EducationItem) => {
    setErr('');
    try {
      await apiRequest(`/api/admin/education/${ed.id}`, { method: 'DELETE' });
      await onRefresh();
      onNotify(`Deleted education record "${ed.institution}".`);
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to delete education record.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl uppercase tracking-wide">Education Manager</h2>
          <p className="text-sm text-[#9AA2AE]">Manage degrees, colleges, coursework notes, and academic documents.</p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              institution: '',
              degree: '',
              field_of_study: '',
              date_range: '',
              location: '',
              description: '',
              image_url: '',
              doc_url: '',
              status: 'published'
            })
          }
          className="cms-btn cms-btn-primary"
        >
          <Plus className="w-4 h-4" /> Add Education
        </button>
      </div>

      {err && <div className="rounded border border-[#DC263B]/50 bg-[#DC263B]/10 p-3 text-xs text-[#FFB3BB]">{err}</div>}

      <div className="space-y-2.5">
        {items.map((ed, idx) => (
          <div key={ed.id} className="cms-card p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-[#DC263B]" />
                <h3 className="font-semibold text-sm">{ed.institution}</h3>
                <span className={`text-[11px] uppercase font-semibold ${ed.status === 'published' ? 'text-emerald-400' : 'text-amber-300'}`}>
                  {ed.status}
                </span>
              </div>
              <p className="text-xs text-[#9AA2AE] mt-1">
                {ed.degree} &middot; {ed.field_of_study} &middot; {ed.date_range}
              </p>
              <p className="text-xs text-[#CBD2DC] mt-1 line-clamp-1">{ed.description}</p>
            </div>
            <div className="flex gap-1.5">
              <button type="button" disabled={idx === 0} onClick={() => move(idx, -1)} className="cms-btn cms-btn-secondary p-2" title="Move Up">
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button type="button" disabled={idx === items.length - 1} onClick={() => move(idx, 1)} className="cms-btn cms-btn-secondary p-2" title="Move Down">
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button type="button" onClick={() => setEditing({ ...ed })} className="cms-btn cms-btn-primary">
                <Edit3 className="w-3.5 h-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => remove(ed)}
                className="cms-btn cms-btn-danger p-2"
                title="Delete"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form onSubmit={save} className="cms-card w-full max-w-xl p-6 space-y-4 border border-white/15">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-lg uppercase">{editing.id ? 'Edit Education' : 'Add Education'}</h3>
              <button type="button" onClick={() => setEditing(null)} className="text-[#9AA2AE] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs text-[#CBD2DC] mb-1">Institution *</label>
                <input
                  className="cms-input"
                  value={editing.institution || ''}
                  onChange={(e) => setEditing({ ...editing, institution: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Degree</label>
                <input
                  className="cms-input"
                  value={editing.degree || ''}
                  onChange={(e) => setEditing({ ...editing, degree: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Field of Study</label>
                <input
                  className="cms-input"
                  value={editing.field_of_study || ''}
                  onChange={(e) => setEditing({ ...editing, field_of_study: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Date Range</label>
                <input
                  className="cms-input"
                  value={editing.date_range || ''}
                  onChange={(e) => setEditing({ ...editing, date_range: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Location</label>
                <input
                  className="cms-input"
                  value={editing.location || ''}
                  onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Coursework &amp; Description</label>
              <textarea
                className="cms-textarea min-h-[85px]"
                value={editing.description || ''}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Academic Transcript / Document (optional)</label>
              <div className="flex gap-2">
                <input
                  className="cms-input text-xs"
                  value={editing.doc_url || ''}
                  onChange={(e) => setEditing({ ...editing, doc_url: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => onPickMedia('general', (url) => setEditing({ ...editing, doc_url: url }))}
                  className="cms-btn cms-btn-secondary shrink-0"
                >
                  <FileText className="w-4 h-4" /> Pick File
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-white/10">
              <select
                className="cms-select w-auto"
                value={editing.status || 'published'}
                onChange={(e) =>
                  setEditing({ ...editing, status: e.target.value === 'draft' ? 'draft' : 'published' })
                }
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
              <div className="flex gap-2">
                <button type="button" onClick={() => setEditing(null)} className="cms-btn cms-btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="cms-btn cms-btn-primary">
                  <Save className="w-4 h-4" />
                  {saving ? 'Saving...' : 'Save Education'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   SECTION 10: CONTACT & SOCIAL LINKS MANAGER
   ============================================================================ */
interface ContactPanelProps {
  contact: ContactSettings;
  socialLinks: SocialLinkItem[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
  onPickMedia: (folder: string, cb: (url: string) => void) => void;
}

export const ContactPanel: React.FC<ContactPanelProps> = ({
  contact,
  socialLinks,
  onRefresh,
  onNotify,
  onPickMedia
}) => {
  const [form, setForm] = useState<ContactSettings>({ ...contact });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const [newSocial, setNewSocial] = useState({ platform: '', label: '', url: '', icon_name: 'link' });

  useEffect(() => {
    setForm({ ...contact });
  }, [contact]);

  const saveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr('');
    try {
      await apiRequest('/api/admin/settings/contact', {
        method: 'PUT',
        body: JSON.stringify(form)
      });
      await onRefresh();
      onNotify('Contact details and resume link saved.');
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to save contact settings.');
    } finally {
      setSaving(false);
    }
  };

  const addSocial = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    try {
      await apiRequest('/api/admin/social-links', {
        method: 'POST',
        body: JSON.stringify(newSocial)
      });
      setNewSocial({ platform: '', label: '', url: '', icon_name: 'link' });
      await onRefresh();
      onNotify('Added social link.');
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Invalid URL or platform.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl uppercase tracking-wide">Contact &amp; Social Links Manager</h2>
        <p className="text-sm text-[#9AA2AE]">
          Update your contact email, resume file/link, contact form visibility, and social profiles.
        </p>
      </div>

      {err && <div className="rounded border border-[#DC263B]/50 bg-[#DC263B]/10 p-3 text-xs text-[#FFB3BB]">{err}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <form onSubmit={saveContact} className="cms-card p-5 space-y-4">
          <h3 className="font-display text-base uppercase border-b border-white/10 pb-2">Contact &amp; Resume</h3>
          <div>
            <label className="block text-xs text-[#CBD2DC] mb-1">Contact Section Heading</label>
            <input
              className="cms-input"
              value={form.heading}
              onChange={(e) => setForm({ ...form, heading: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs text-[#CBD2DC] mb-1">Contact Subtitle</label>
            <textarea
              className="cms-textarea min-h-[70px]"
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs text-[#CBD2DC] mb-1">Primary Contact Email *</label>
            <input
              type="email"
              className="cms-input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="block text-xs text-[#CBD2DC] mb-1">Resume PDF / External Link (optional)</label>
            <div className="flex gap-2">
              <input
                className="cms-input text-xs"
                placeholder="Upload PDF or paste Drive/Portfolio resume URL"
                value={form.resumeUrl}
                onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })}
              />
              <button
                type="button"
                onClick={() => onPickMedia('general', (url) => setForm({ ...form, resumeUrl: url }))}
                className="cms-btn cms-btn-secondary shrink-0"
              >
                <FileText className="w-4 h-4" /> Browse
              </button>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={form.contactFormEnabled}
              onChange={(e) => setForm({ ...form, contactFormEnabled: e.target.checked })}
              className="accent-[#DC263B]"
            />
            Show interactive Contact Form on portfolio
          </label>

          <button type="submit" disabled={saving} className="cms-btn cms-btn-primary">
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Contact Details'}
          </button>
        </form>

        <div className="cms-card p-5 space-y-4">
          <h3 className="font-display text-base uppercase border-b border-white/10 pb-2">Social &amp; Profile Links</h3>

          <div className="space-y-2.5">
            {socialLinks.map((soc) => (
              <div key={soc.id} className="cms-subcard p-3 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#F5F7FA]">
                    {soc.label} <span className="text-[#9AA2AE] font-normal">({soc.platform})</span>
                  </p>
                  <p className="text-[11px] font-mono-code text-[#9AA2AE] truncate">{soc.url}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={async () => {
                      setErr('');
                      try {
                        await apiRequest(`/api/admin/social-links/${soc.id}`, {
                          method: 'PUT',
                          body: JSON.stringify({ ...soc, isVisible: !soc.isVisible })
                        });
                        await onRefresh();
                      } catch (e2) {
                        setErr(e2 instanceof ApiError ? e2.message : 'Unable to update social link.');
                      }
                    }}
                    className="cms-btn cms-btn-secondary text-xs"
                  >
                    {soc.isVisible ? 'Visible' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      setErr('');
                      try {
                        await apiRequest(`/api/admin/social-links/${soc.id}`, { method: 'DELETE' });
                        await onRefresh();
                        onNotify(`Removed ${soc.platform}.`);
                      } catch (e2) {
                        setErr(e2 instanceof ApiError ? e2.message : 'Unable to delete social link.');
                      }
                    }}
                    className="cms-btn cms-btn-danger p-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={addSocial} className="cms-subcard p-3.5 space-y-2.5">
            <p className="text-xs font-semibold text-[#CBD2DC]">Add Social Link</p>
            <div className="grid grid-cols-2 gap-2">
              <input
                className="cms-input text-xs"
                placeholder="Platform (e.g. X)"
                value={newSocial.platform}
                onChange={(e) => setNewSocial({ ...newSocial, platform: e.target.value, label: e.target.value })}
                required
              />
              <select
                className="cms-select text-xs"
                value={newSocial.icon_name}
                onChange={(e) => setNewSocial({ ...newSocial, icon_name: e.target.value })}
              >
                <option value="github">GitHub Icon</option>
                <option value="linkedin">LinkedIn Icon</option>
                <option value="youtube">YouTube Icon</option>
                <option value="mail">Email Icon</option>
                <option value="link">Globe / Link Icon</option>
              </select>
            </div>
            <div className="flex gap-2">
              <input
                className="cms-input text-xs flex-1"
                placeholder="https://..."
                value={newSocial.url}
                onChange={(e) => setNewSocial({ ...newSocial, url: e.target.value })}
                required
              />
              <button type="submit" className="cms-btn cms-btn-primary shrink-0">
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
