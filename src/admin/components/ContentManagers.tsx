import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  Crop,
  Edit3,
  Eye,
  Image as ImageIcon,
  Layers,
  Monitor,
  Plus,
  RotateCcw,
  Save,
  Search,
  Sliders,
  Smartphone,
  Sparkles,
  Star,
  Tablet,
  Trash2,
  Upload,
  UploadCloud,
  X
} from 'lucide-react';
import { apiRequest, ApiError, uploadMediaFile } from '../api';
import type {
  AnimationSettings,
  GalaxyThemeType,
  MilestoneItem,
  ProfileSettings,
  ProjectGalleryImage,
  ProjectItem,
  SkillCategoryItem,
  SkillItem,
  SkillLearningStatus,
  SkillsUniverseConfig
} from '../types';
import { ImageEditorModal } from './ImageEditorModal';
import { SkillIconGlyph, SkillIconPicker } from './SkillIconLibrary';

/* ============================================================================
   SECTION 02: PROFILE & ABOUT ME MANAGER
   ============================================================================ */
interface AboutPanelProps {
  profile: ProfileSettings;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
  onPickMedia: (folder: string, cb: (url: string) => void) => void;
  onOpenPreview?: (hash?: string) => void;
}

const POSITION_PRESETS = [
  { value: 'center center', label: 'Center' },
  { value: 'center top', label: 'Top Focus' },
  { value: 'center 20%', label: 'Upper Portrait (20%)' },
  { value: 'left center', label: 'Left Align' },
  { value: 'right center', label: 'Right Align' },
  { value: 'center bottom', label: 'Bottom Align' }
];

export const AboutPanel: React.FC<AboutPanelProps> = ({
  profile,
  onRefresh,
  onNotify,
  onPickMedia,
  onOpenPreview
}) => {
  const [form, setForm] = useState<ProfileSettings>({
    heroImageOriginal: profile.heroImage || '',
    heroImagePosition: 'center center',
    syncProfileImageEverywhere: true,
    showNavAvatar: false,
    ...profile
  });
  const [newMarqueeText, setNewMarqueeText] = useState('');
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [cropOpen, setCropOpen] = useState(false);
  const [err, setErr] = useState('');
  const profileFileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setForm({
      heroImageOriginal: profile.heroImageOriginal || profile.heroImage || '',
      heroImagePosition: profile.heroImagePosition || 'center center',
      syncProfileImageEverywhere: profile.syncProfileImageEverywhere !== false,
      showNavAvatar: Boolean(profile.showNavAvatar),
      ...profile
    });
  }, [profile]);

  const marqueeItems = Array.isArray(form.interests) ? form.interests : [];
  const syncEverywhere = form.syncProfileImageEverywhere !== false;

  const updateMarqueeItem = (idx: number, val: string) => {
    const next = [...marqueeItems];
    next[idx] = val;
    setForm({ ...form, interests: next });
  };

  const addMarqueeItem = () => {
    const clean = newMarqueeText.trim();
    if (!clean) return;
    setForm({ ...form, interests: [...marqueeItems, clean] });
    setNewMarqueeText('');
  };

  const moveMarqueeItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= marqueeItems.length) return;
    const next = [...marqueeItems];
    const [picked] = next.splice(idx, 1);
    next.splice(target, 0, picked);
    setForm({ ...form, interests: next });
  };

  const removeMarqueeItem = (idx: number) => {
    const next = marqueeItems.filter((_, i) => i !== idx);
    setForm({ ...form, interests: next });
  };

  const applyNewProfilePhoto = (url: string, markAsOriginal = false) => {
    setForm((prev) => ({
      ...prev,
      heroImage: url,
      heroImageOriginal: markAsOriginal ? url : prev.heroImageOriginal || prev.heroImage || url,
      polaroidImage: prev.syncProfileImageEverywhere !== false ? url : prev.polaroidImage
    }));
  };

  const handleProfileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr('');
    setUploadingPhoto(true);
    try {
      const uploaded = await uploadMediaFile(file, 'profile', form.heroImageAlt || form.fullName);
      applyNewProfilePhoto(uploaded.url, true);
      await onRefresh();
      onNotify('Uploaded new profile photo. Click Save Draft or Save & Publish to apply everywhere.');
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Profile upload failed.');
    } finally {
      setUploadingPhoto(false);
      if (profileFileRef.current) profileFileRef.current.value = '';
    }
  };

  const persistProfile = async (alsoPublish: boolean) => {
    setErr('');
    const cleaned: ProfileSettings = {
      ...form,
      polaroidImage: syncEverywhere ? form.heroImage : form.polaroidImage,
      interests: marqueeItems.map((s) => s.trim()).filter(Boolean)
    };
    await apiRequest('/api/admin/settings/profile', {
      method: 'PUT',
      body: JSON.stringify(cleaned)
    });
    if (alsoPublish) {
      const pub = await apiRequest<{ ok: boolean; versionNum: number }>('/api/admin/publish', {
        method: 'POST',
        body: JSON.stringify({ summary: 'Updated profile photography & About Me content' })
      });
      await onRefresh();
      onNotify(`Profile & About Me published live (v${pub.versionNum})!`);
    } else {
      await onRefresh();
      onNotify('Profile & About Me saved to draft.');
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await persistProfile(false);
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const saveAndPublish = async () => {
    setPublishing(true);
    try {
      await persistProfile(true);
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to publish profile.');
    } finally {
      setPublishing(false);
    }
  };

  return (
    <form onSubmit={save} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl uppercase tracking-wide">Profile &amp; About Me Manager</h2>
          <p className="text-sm text-[#9AA2AE]">
            Manage your profile photography (crop, zoom, position, auto-sync across Home &amp; About), personal introduction, and pillars.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {onOpenPreview && (
            <button type="button" onClick={() => onOpenPreview('#home')} className="cms-btn cms-btn-secondary">
              <Eye className="w-4 h-4 text-[#DC263B]" /> Live Preview
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setForm({
                heroImageOriginal: profile.heroImageOriginal || profile.heroImage || '',
                heroImagePosition: profile.heroImagePosition || 'center center',
                syncProfileImageEverywhere: profile.syncProfileImageEverywhere !== false,
                showNavAvatar: Boolean(profile.showNavAvatar),
                ...profile
              });
              onNotify('Reverted unsaved profile changes.');
            }}
            className="cms-btn cms-btn-secondary"
          >
            <RotateCcw className="w-4 h-4" /> Cancel
          </button>
          <button type="submit" disabled={saving || publishing} className="cms-btn cms-btn-secondary">
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Draft'}
          </button>
          <button
            type="button"
            disabled={saving || publishing}
            onClick={saveAndPublish}
            className="cms-btn cms-btn-primary"
          >
            <UploadCloud className="w-4 h-4" />
            {publishing ? 'Publishing...' : 'Publish Changes'}
          </button>
        </div>
      </div>

      {err && <div className="rounded border border-[#DC263B]/50 bg-[#DC263B]/10 p-3 text-xs text-[#FFB3BB]">{err}</div>}

      {/* Unified Profile Image Manager */}
      <div className="cms-card p-5 space-y-4 border border-white/10">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div>
            <h3 className="font-display text-base uppercase tracking-wide">Profile Photo Manager</h3>
            <p className="text-xs text-[#9AA2AE]">
              Upload, crop/zoom, reposition, remove or restore your profile portrait. Automatically updates every portfolio section using your profile image.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="cms-btn cms-btn-primary text-xs">
              <Upload className="w-3.5 h-3.5" />
              {uploadingPhoto ? 'Uploading...' : 'Upload Photo'}
              <input
                ref={profileFileRef}
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploadingPhoto}
                onChange={handleProfileUpload}
              />
            </label>
            <button
              type="button"
              onClick={() => onPickMedia('profile', (url) => applyNewProfilePhoto(url, true))}
              className="cms-btn cms-btn-secondary text-xs"
            >
              <ImageIcon className="w-3.5 h-3.5" /> Library
            </button>
            <button
              type="button"
              disabled={!form.heroImage}
              onClick={() => setCropOpen(true)}
              className="cms-btn cms-btn-secondary text-xs"
            >
              <Crop className="w-3.5 h-3.5 text-[#DC263B]" /> Crop &amp; Zoom
            </button>
            {form.heroImageOriginal && form.heroImageOriginal !== form.heroImage && (
              <button
                type="button"
                onClick={() => {
                  applyNewProfilePhoto(form.heroImageOriginal!, false);
                  onNotify('Restored original uncropped profile image.');
                }}
                className="cms-btn cms-btn-secondary text-xs"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Restore Original
              </button>
            )}
            {form.heroImage && (
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    heroImage: '',
                    polaroidImage: syncEverywhere ? '' : form.polaroidImage
                  })
                }
                className="cms-btn cms-btn-danger text-xs"
              >
                <Trash2 className="w-3.5 h-3.5" /> Remove
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Desktop & Mobile Appearance Preview */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 cms-subcard p-3 space-y-2">
              <div className="flex items-center justify-between text-[11px] text-[#9AA2AE]">
                <span className="flex items-center gap-1 font-semibold text-[#F5F7FA]">
                  <Monitor className="w-3.5 h-3.5 text-[#DC263B]" /> Desktop Hero Frame
                </span>
                <span className="font-mono-code">1500:1049</span>
              </div>
              <div className="aspect-[1500/1049] rounded-md overflow-hidden bg-[#151515] border border-[#DC263B]/40 grid place-items-center">
                {form.heroImage ? (
                  <img
                    src={form.heroImage}
                    alt={form.heroImageAlt || form.fullName}
                    style={{ objectPosition: form.heroImagePosition || 'center center' }}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center p-4 text-xs text-[#9AA2AE]">
                    Profile photo removed — monogram fallback ({form.initials || 'SA'}) active
                  </div>
                )}
              </div>
            </div>

            <div className="cms-subcard p-3 space-y-2">
              <div className="flex items-center justify-between text-[11px] text-[#9AA2AE]">
                <span className="flex items-center gap-1 font-semibold text-[#F5F7FA]">
                  <Smartphone className="w-3.5 h-3.5 text-[#DC263B]" /> Mobile / Polaroid
                </span>
              </div>
              <div className="aspect-[4/4.2] rounded overflow-hidden bg-[#151515] border border-white/15 grid place-items-center">
                {(syncEverywhere ? form.heroImage : form.polaroidImage) ? (
                  <img
                    src={syncEverywhere ? form.heroImage : form.polaroidImage}
                    alt={form.heroImageAlt || form.fullName}
                    style={{ objectPosition: form.heroImagePosition || 'center center' }}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-[11px] text-[#9AA2AE] px-2 text-center">No image</span>
                )}
              </div>
            </div>
          </div>

          {/* Profile Photo Controls */}
          <div className="lg:col-span-6 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Active Profile Image URL</label>
                <input
                  className="cms-input text-xs font-mono-code"
                  value={form.heroImage || ''}
                  onChange={(e) => applyNewProfilePhoto(e.target.value, false)}
                  placeholder="/uploads/profile/..."
                />
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Focal Positioning Preset</label>
                <select
                  className="cms-select text-xs"
                  value={form.heroImagePosition || 'center center'}
                  onChange={(e) => setForm({ ...form, heroImagePosition: e.target.value })}
                >
                  {POSITION_PRESETS.map((pos) => (
                    <option key={pos.value} value={pos.value}>
                      {pos.label} ({pos.value})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Alternative Text (Accessibility &amp; SEO)</label>
              <input
                className="cms-input text-xs"
                value={form.heroImageAlt || ''}
                onChange={(e) => setForm({ ...form, heroImageAlt: e.target.value })}
                placeholder="Describe your profile photograph cleanly..."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <label className="cms-subcard p-2.5 flex items-start gap-2.5 cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={syncEverywhere}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      syncProfileImageEverywhere: e.target.checked,
                      polaroidImage: e.target.checked ? form.heroImage : form.polaroidImage
                    })
                  }
                  className="accent-[#DC263B] mt-0.5"
                />
                <span>
                  <strong className="block text-[#F5F7FA]">Auto-Sync Photo Everywhere</strong>
                  <span className="text-[11px] text-[#9AA2AE]">
                    Sync Home Hero, About Me Polaroid &amp; Intro from one photo.
                  </span>
                </span>
              </label>

              <label className="cms-subcard p-2.5 flex items-start gap-2.5 cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={Boolean(form.showNavAvatar)}
                  onChange={(e) => setForm({ ...form, showNavAvatar: e.target.checked })}
                  className="accent-[#DC263B] mt-0.5"
                />
                <span>
                  <strong className="block text-[#F5F7FA]">Show Nav Profile Avatar</strong>
                  <span className="text-[11px] text-[#9AA2AE]">
                    Display a crisp circular portrait badge next to the top brand name.
                  </span>
                </span>
              </label>
            </div>

            {!syncEverywhere && (
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Custom About Polaroid Image (Override)</label>
                <div className="flex gap-2">
                  <input
                    className="cms-input text-xs flex-1"
                    value={form.polaroidImage || ''}
                    onChange={(e) => setForm({ ...form, polaroidImage: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => onPickMedia('profile', (url) => setForm({ ...form, polaroidImage: url }))}
                    className="cms-btn cms-btn-secondary shrink-0 px-2.5 text-xs"
                  >
                    <ImageIcon className="w-3.5 h-3.5" /> Pick Polaroid
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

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
            Biography, Polaroid Meta &amp; Moving Line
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

          <div className="cms-subcard p-3.5 space-y-3 border border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-[#F5F7FA]">
                  Moving Line (Marquee Ribbon) Text
                </label>
                <p className="text-[11px] text-[#9AA2AE]">
                  Add, update, reorder, or remove phrases displayed in the scrolling hero ribbon.
                </p>
              </div>
              <button
                type="button"
                disabled={publishing}
                onClick={saveAndPublish}
                className="cms-btn cms-btn-primary text-xs py-1.5 px-3"
              >
                <UploadCloud className="w-3.5 h-3.5" />
                {publishing ? 'Publishing...' : 'Save & Publish Live'}
              </button>
            </div>

            <div className="flex gap-2">
              <input
                className="cms-input text-xs flex-1"
                placeholder="Add new moving line text (e.g. Full-Stack Engineering)"
                value={newMarqueeText}
                onChange={(e) => setNewMarqueeText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addMarqueeItem();
                  }
                }}
              />
              <button type="button" onClick={addMarqueeItem} className="cms-btn cms-btn-secondary shrink-0 text-xs">
                <Plus className="w-3.5 h-3.5" /> Add Text
              </button>
            </div>

            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {marqueeItems.length === 0 ? (
                <p className="text-xs text-[#9AA2AE] py-2">No moving line items yet. Add one above.</p>
              ) : (
                marqueeItems.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <span className="text-[11px] font-mono-code text-[#DC263B] w-5 text-center shrink-0">
                      {idx + 1}
                    </span>
                    <input
                      className="cms-input text-xs flex-1 py-1.5"
                      value={item}
                      onChange={(e) => updateMarqueeItem(idx, e.target.value)}
                    />
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveMarqueeItem(idx, -1)}
                      className="cms-btn cms-btn-secondary p-1.5"
                      title="Move earlier"
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === marqueeItems.length - 1}
                      onClick={() => moveMarqueeItem(idx, 1)}
                      className="cms-btn cms-btn-secondary p-1.5"
                      title="Move later"
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeMarqueeItem(idx)}
                      className="cms-btn cms-btn-danger p-1.5"
                      title="Remove item"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {marqueeItems.some((s) => s.trim()) && (
              <div className="rounded bg-[#08090C] border border-[#DC263B]/40 px-3 py-2 text-[11px] font-display uppercase tracking-wider text-[#F5F7FA] overflow-x-auto whitespace-nowrap">
                {marqueeItems
                  .map((s) => s.trim())
                  .filter(Boolean)
                  .map((s, idx) => (
                    <span key={idx}>
                      {idx > 0 && <span className="text-[#DC263B] mx-2">&#10022;</span>}
                      {s}
                    </span>
                  ))}
              </div>
            )}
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

      <ImageEditorModal
        open={cropOpen}
        imageUrl={form.heroImageOriginal || form.heroImage}
        altText={form.heroImageAlt || form.fullName}
        defaultFolder="profile"
        defaultAspect="16:10"
        title="Crop & Reposition Profile Photo"
        onClose={() => setCropOpen(false)}
        onMediaUploaded={onRefresh}
        onSaved={(newUrl) => {
          applyNewProfilePhoto(newUrl, false);
          onNotify('Saved cropped profile copy cleanly (original photo retained in Media Library).');
        }}
      />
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
  onOpenPreview?: (hash?: string) => void;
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

export const ProjectsPanel: React.FC<ProjectsPanelProps> = ({
  projects,
  onRefresh,
  onNotify,
  onPickMedia,
  onOpenPreview
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [editing, setEditing] = useState<Partial<ProjectItem> | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [cropTarget, setCropTarget] = useState<{ mode: 'cover' } | { mode: 'gallery'; index: number } | null>(null);
  const [err, setErr] = useState('');
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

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
    setErr('');
    try {
      await apiRequest('/api/admin/projects/reorder', {
        method: 'PUT',
        body: JSON.stringify({ ids: copy.map((p) => p.id) })
      });
      await onRefresh();
      onNotify('Project display order updated.');
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to reorder projects.');
    }
  };

  const togglePublish = async (p: ProjectItem) => {
    setErr('');
    try {
      await apiRequest(`/api/admin/projects/${p.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          ...p,
          status: p.status === 'published' ? 'draft' : 'published'
        })
      });
      await onRefresh();
      onNotify(`Project "${p.title}" set to ${p.status === 'published' ? 'draft' : 'published'}.`);
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to change project status.');
    }
  };

  const deleteProject = async (p: ProjectItem) => {
    setErr('');
    try {
      await apiRequest(`/api/admin/projects/${p.id}`, { method: 'DELETE' });
      await onRefresh();
      onNotify(`Deleted project "${p.title}".`);
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to delete project.');
    }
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

  const handleUploadCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setErr('');
    setUploadingCover(true);
    try {
      const uploaded = await uploadMediaFile(file, 'projects', editing.cover_alt || editing.title || file.name);
      await onRefresh();
      setEditing({ ...editing, cover_image: uploaded.url });
      onNotify('Uploaded project cover image.');
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Cover upload failed.');
    } finally {
      setUploadingCover(false);
      if (coverInputRef.current) coverInputRef.current.value = '';
    }
  };

  const handleUploadScreenshots = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !editing) return;
    setErr('');
    setUploadingGallery(true);
    try {
      const added: ProjectGalleryImage[] = [];
      for (const file of Array.from(files)) {
        const uploaded = await uploadMediaFile(file, 'screenshots', editing.title || file.name);
        added.push({
          image_url: uploaded.url,
          caption: '',
          alt_text: `${editing.title || 'Project'} screenshot`
        });
      }
      await onRefresh();
      setEditing({ ...editing, gallery: [...(editing.gallery || []), ...added] });
      onNotify(`Added ${added.length} screenshot(s) to project gallery.`);
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Screenshot upload failed.');
    } finally {
      setUploadingGallery(false);
      if (galleryInputRef.current) galleryInputRef.current.value = '';
    }
  };

  const moveGalleryImage = (idx: number, dir: -1 | 1) => {
    if (!editing) return;
    const gallery = [...(editing.gallery || [])];
    const target = idx + dir;
    if (target < 0 || target >= gallery.length) return;
    const [picked] = gallery.splice(idx, 1);
    gallery.splice(target, 0, picked);
    setEditing({ ...editing, gallery });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl uppercase tracking-wide">Projects Manager</h2>
          <p className="text-sm text-[#9AA2AE]">
            Manage cover photography, crop images, upload &amp; reorder multi-screenshot galleries, set thumbnails, and publish case studies.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {onOpenPreview && (
            <button type="button" onClick={() => onOpenPreview('#projects')} className="cms-btn cms-btn-secondary">
              <Eye className="w-4 h-4 text-[#DC263B]" /> Live Preview
            </button>
          )}
          <button type="button" onClick={() => setEditing(emptyProject())} className="cms-btn cms-btn-primary">
            <Plus className="w-4 h-4" /> New Project
          </button>
        </div>
      </div>

      {err && !editing && (
        <div className="rounded border border-[#DC263B]/50 bg-[#DC263B]/10 p-3 text-xs text-[#FFB3BB]">{err}</div>
      )}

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
                {p.category} &middot; {p.techStack.join(' · ')} &middot; {(p.gallery || []).length} screenshots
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

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
            </div>

            {/* Cover & Thumbnail Manager */}
            <div className="cms-subcard p-4 space-y-3 border border-white/10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wide">Project Cover &amp; Card Thumbnail</h4>
                  <p className="text-[11px] text-[#9AA2AE]">
                    Displayed on project cards and at the top of the project modal. Supports crop, upload, replace, and alt text.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <label className="cms-btn cms-btn-primary text-xs">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingCover ? 'Uploading...' : 'Upload Cover'}
                    <input
                      ref={coverInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={uploadingCover}
                      onChange={handleUploadCover}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => onPickMedia('projects', (url) => setEditing({ ...editing, cover_image: url }))}
                    className="cms-btn cms-btn-secondary text-xs"
                  >
                    <ImageIcon className="w-3.5 h-3.5" /> Library
                  </button>
                  {editing.cover_image && (
                    <button
                      type="button"
                      onClick={() => setCropTarget({ mode: 'cover' })}
                      className="cms-btn cms-btn-secondary text-xs"
                    >
                      <Crop className="w-3.5 h-3.5 text-[#DC263B]" /> Crop Cover
                    </button>
                  )}
                  {editing.cover_image && (
                    <button
                      type="button"
                      onClick={() => setEditing({ ...editing, cover_image: '' })}
                      className="cms-btn cms-btn-danger px-2.5 text-xs"
                      title="Remove cover image"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                <div className="aspect-[16/10] rounded bg-[#08090C] overflow-hidden border border-white/10 grid place-items-center">
                  {editing.cover_image ? (
                    <img
                      src={editing.cover_image}
                      alt={editing.cover_alt || editing.title || 'Cover preview'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-[11px] text-[#9AA2AE]">No cover selected</span>
                  )}
                </div>
                <div className="sm:col-span-2 space-y-2.5">
                  <div>
                    <label className="block text-[11px] text-[#CBD2DC] mb-1">Cover Image URL</label>
                    <input
                      className="cms-input text-xs font-mono-code"
                      value={editing.cover_image || ''}
                      onChange={(e) => setEditing({ ...editing, cover_image: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#CBD2DC] mb-1">Cover Alternative Text (SEO &amp; Screen Readers)</label>
                    <input
                      className="cms-input text-xs"
                      placeholder="Describe the project cover image..."
                      value={editing.cover_alt || ''}
                      onChange={(e) => setEditing({ ...editing, cover_alt: e.target.value })}
                    />
                  </div>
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

            {/* Project Screenshot Gallery */}
            <div className="cms-subcard p-4 space-y-3 border border-white/10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wide">Project Screenshot Gallery</h4>
                  <p className="text-[11px] text-[#9AA2AE]">
                    Upload multiple screenshots, reorder slides, crop copies, add captions/alt text, or promote any screenshot to Cover Thumbnail.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <label className="cms-btn cms-btn-primary text-xs">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingGallery ? 'Uploading...' : 'Upload Screenshots'}
                    <input
                      ref={galleryInputRef}
                      type="file"
                      multiple
                      accept="image/*"
                      className="hidden"
                      disabled={uploadingGallery}
                      onChange={handleUploadScreenshots}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      onPickMedia('screenshots', (url) => {
                        const nextGallery: ProjectGalleryImage[] = [
                          ...(editing.gallery || []),
                          { image_url: url, caption: '', alt_text: editing.title || 'Project screenshot' }
                        ];
                        setEditing({ ...editing, gallery: nextGallery });
                      })
                    }
                    className="cms-btn cms-btn-secondary text-xs"
                  >
                    <Plus className="w-3.5 h-3.5" /> Pick from Library
                  </button>
                </div>
              </div>

              {(editing.gallery || []).length === 0 ? (
                <p className="text-xs text-[#9AA2AE] py-2">No gallery screenshots attached yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {(editing.gallery || []).map((g, gi) => {
                    const isCover = editing.cover_image === g.image_url;
                    return (
                      <div key={gi} className="bg-[#08090C] p-3 rounded border border-white/10 space-y-2">
                        <div className="flex flex-wrap items-center gap-3">
                          <img
                            src={g.image_url}
                            alt={g.alt_text || 'Screenshot'}
                            className="w-24 h-16 rounded object-cover border border-white/10 shrink-0"
                          />
                          <div className="flex-1 min-w-[200px] grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input
                              className="cms-input text-xs"
                              placeholder="Image caption (shown in modal gallery)"
                              value={g.caption}
                              onChange={(e) => {
                                const next = [...(editing.gallery || [])];
                                next[gi] = { ...g, caption: e.target.value };
                                setEditing({ ...editing, gallery: next });
                              }}
                            />
                            <input
                              className="cms-input text-xs"
                              placeholder="Alt text description"
                              value={g.alt_text}
                              onChange={(e) => {
                                const next = [...(editing.gallery || [])];
                                next[gi] = { ...g, alt_text: e.target.value };
                                setEditing({ ...editing, gallery: next });
                              }}
                            />
                          </div>
                          <div className="flex flex-wrap items-center gap-1 shrink-0">
                            <button
                              type="button"
                              disabled={gi === 0}
                              onClick={() => moveGalleryImage(gi, -1)}
                              className="cms-btn cms-btn-secondary p-1.5"
                              title="Move screenshot up"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={gi === (editing.gallery || []).length - 1}
                              onClick={() => moveGalleryImage(gi, 1)}
                              className="cms-btn cms-btn-secondary p-1.5"
                              title="Move screenshot down"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setCropTarget({ mode: 'gallery', index: gi })}
                              className="cms-btn cms-btn-secondary p-1.5"
                              title="Crop & reposition screenshot"
                            >
                              <Crop className="w-3.5 h-3.5 text-[#DC263B]" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditing({
                                  ...editing,
                                  cover_image: g.image_url,
                                  cover_alt: g.alt_text || editing.cover_alt || editing.title
                                });
                                onNotify('Set screenshot as project cover thumbnail.');
                              }}
                              className={`cms-btn py-1.5 px-2 text-[11px] ${
                                isCover ? 'cms-btn-primary' : 'cms-btn-secondary'
                              }`}
                              title="Use as card cover thumbnail"
                            >
                              <Check className="w-3 h-3" /> {isCover ? 'Cover' : 'Set Cover'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const next = [...(editing.gallery || [])];
                                next.splice(gi, 1);
                                setEditing({ ...editing, gallery: next });
                              }}
                              className="cms-btn cms-btn-danger p-1.5"
                              title="Remove screenshot"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex flex-wrap justify-between items-center gap-2.5 pt-3 border-t border-white/10">
              {onOpenPreview ? (
                <button
                  type="button"
                  onClick={() => onOpenPreview(editing.slug ? `#project/${editing.slug}` : '#projects')}
                  className="cms-btn cms-btn-secondary text-xs"
                >
                  <Eye className="w-3.5 h-3.5 text-[#DC263B]" /> Preview Portfolio Modal
                </button>
              ) : (
                <span />
              )}
              <div className="flex gap-2.5">
                <button type="button" onClick={() => setEditing(null)} className="cms-btn cms-btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="cms-btn cms-btn-primary">
                  <Save className="w-4 h-4" />
                  {saving ? 'Saving...' : 'Save Project'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      <ImageEditorModal
        open={Boolean(cropTarget)}
        imageUrl={
          cropTarget?.mode === 'cover'
            ? editing?.cover_image || ''
            : cropTarget?.mode === 'gallery'
              ? editing?.gallery?.[cropTarget.index]?.image_url || ''
              : ''
        }
        altText={editing?.title || 'Project image'}
        defaultFolder={cropTarget?.mode === 'gallery' ? 'screenshots' : 'projects'}
        defaultAspect="16:10"
        title={cropTarget?.mode === 'cover' ? 'Crop Project Cover Image' : 'Crop Project Screenshot'}
        onClose={() => setCropTarget(null)}
        onMediaUploaded={onRefresh}
        onSaved={(newUrl) => {
          if (!editing || !cropTarget) return;
          if (cropTarget.mode === 'cover') {
            setEditing({ ...editing, cover_image: newUrl });
          } else {
            const next = [...(editing.gallery || [])];
            if (next[cropTarget.index]) {
              next[cropTarget.index] = { ...next[cropTarget.index], image_url: newUrl };
            }
            setEditing({ ...editing, gallery: next });
          }
          onNotify('Saved cropped project image copy.');
        }}
      />
    </div>
  );
};

/* ============================================================================
   SECTION 04: SKILLS & ICON LIBRARY MANAGER (NO PROFICIENCY PERCENTAGES)
   ============================================================================ */
const PRESET_SKILL_CATEGORIES = [
  'Programming Languages',
  'Web Development',
  'Computer Science',
  'AI & Emerging Technology',
  'Cybersecurity',
  'Design & Creative Development',
  'Backend Development',
  'Database',
  'Developer Tools'
];

const GALAXY_THEME_OPTIONS: Array<{ value: GalaxyThemeType; label: string; desc: string }> = [
  { value: 'programming', label: 'Metallic Planets (Programming)', desc: 'Brushed titanium core + crimson orbital band' },
  { value: 'web', label: 'Luminous Glass Spheres (Web)', desc: 'Transmissive clearcoat sphere + glowing wireframe' },
  { value: 'cs', label: 'Geometric Lattice (CS)', desc: 'Faceted polyhedron crystal + lattice cage' },
  { value: 'ai', label: 'Futuristic Energy Orbs (AI)', desc: 'Neural torus-knot plasma core + containment shell' },
  { value: 'cyber', label: 'Digital Shields (Cybersecurity)', desc: 'Armored hexagonal prism + crimson perimeter rim' },
  { value: 'design', label: 'Holographic Objects (Design)', desc: 'Iridescent prism + intersecting orbital halo' }
];

const DEFAULT_UNIVERSE_FX: SkillsUniverseConfig = {
  starsEnabled: true,
  orbitalRingsEnabled: true,
  bloomEnabled: true,
  connectionsEnabled: true,
  radarGridEnabled: true,
  particleBurstsEnabled: true,
  autoRotate: true,
  orbitSpeed: 1.0
};

interface SkillsPanelProps {
  categories: SkillCategoryItem[];
  skills: SkillItem[];
  projects?: ProjectItem[];
  milestones?: MilestoneItem[];
  animations?: AnimationSettings;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
  onPickMedia: (folder: string, cb: (url: string) => void) => void;
  onOpenPreview?: (hash?: string) => void;
}

export const SkillsPanel: React.FC<SkillsPanelProps> = ({
  categories,
  skills,
  projects = [],
  milestones = [],
  animations,
  onRefresh,
  onNotify,
  onPickMedia,
  onOpenPreview
}) => {
  const [catName, setCatName] = useState('');
  const [catSub, setCatSub] = useState('');
  const [catIconName, setCatIconName] = useState('code');
  const [catIconUrl, setCatIconUrl] = useState('');
  const [catTheme, setCatTheme] = useState<GalaxyThemeType>('programming');
  const [editingCategory, setEditingCategory] = useState<Partial<SkillCategoryItem> | null>(null);
  const [editingSkill, setEditingSkill] = useState<Partial<SkillItem> | null>(null);
  const [deleteSkillTarget, setDeleteSkillTarget] = useState<{ skill: SkillItem; refs: string[] } | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [universeFx, setUniverseFx] = useState<SkillsUniverseConfig>({
    ...DEFAULT_UNIVERSE_FX,
    ...(animations?.skillsUniverse || {})
  });
  const [fxOpen, setFxOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewViewport, setPreviewViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [previewKey, setPreviewKey] = useState(1);
  const [saving, setSaving] = useState(false);
  const [savingCat, setSavingCat] = useState(false);
  const [savingFx, setSavingFx] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    setUniverseFx({
      ...DEFAULT_UNIVERSE_FX,
      ...(animations?.skillsUniverse || {})
    });
  }, [animations]);

  const publishSkillsLive = async () => {
    setPublishing(true);
    setErr('');
    try {
      const pub = await apiRequest<{ ok: boolean; versionNum: number }>('/api/admin/publish', {
        method: 'POST',
        body: JSON.stringify({ summary: 'Updated 3D Skills Universe, galaxies & skills' })
      });
      await onRefresh();
      setPreviewKey((k) => k + 1);
      onNotify(`3D Skills Universe published live (v${pub.versionNum})!`);
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to publish skills.');
    } finally {
      setPublishing(false);
    }
  };

  const saveUniverseSettings = async (alsoPublish = false) => {
    setSavingFx(true);
    setErr('');
    try {
      const mergedAnimations = {
        ...(animations || {}),
        skillsUniverse: { ...universeFx }
      };
      await apiRequest('/api/admin/settings/animations', {
        method: 'PUT',
        body: JSON.stringify(mergedAnimations)
      });
      if (alsoPublish) {
        const pub = await apiRequest<{ ok: boolean; versionNum: number }>('/api/admin/publish', {
          method: 'POST',
          body: JSON.stringify({ summary: 'Updated 3D Skills Universe visual FX & orbit speed' })
        });
        onNotify(`3D Universe FX saved & published live (v${pub.versionNum})!`);
      } else {
        onNotify('3D Skills Universe FX settings saved to draft.');
      }
      await onRefresh();
      setPreviewKey((k) => k + 1);
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to save 3D Universe settings.');
    } finally {
      setSavingFx(false);
    }
  };

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    setErr('');
    const themeColors: Record<GalaxyThemeType, string> = {
      programming: '#3987FF',
      web: '#20D6D2',
      cs: '#A879FF',
      ai: '#FFC857',
      cyber: '#DC263B',
      design: '#FF75B5'
    };
    try {
      await apiRequest('/api/admin/skill-categories', {
        method: 'POST',
        body: JSON.stringify({
          name: catName.trim(),
          subtitle: catSub.trim(),
          icon_name: catIconName || 'code',
          icon_url: catIconUrl.trim(),
          galaxy_theme: catTheme,
          accent_hex: themeColors[catTheme] || '#3987FF',
          orbit_radius: 10.8,
          orbit_angle: (categories.length * 60) % 360,
          connections: []
        })
      });
      setCatName('');
      setCatSub('');
      setCatIconName('code');
      setCatIconUrl('');
      await onRefresh();
      onNotify('Added new 3D galaxy category.');
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to create category.');
    }
  };

  const saveCategory = async (e: React.FormEvent, alsoPublish = false) => {
    e.preventDefault();
    if (!editingCategory || !editingCategory.id) return;
    setSavingCat(true);
    setErr('');
    try {
      await apiRequest(`/api/admin/skill-categories/${editingCategory.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          name: (editingCategory.name || '').trim(),
          subtitle: (editingCategory.subtitle || '').trim(),
          icon_name: editingCategory.icon_name || 'code',
          icon_url: (editingCategory.icon_url || '').trim(),
          galaxy_theme: editingCategory.galaxy_theme || 'programming',
          accent_hex: editingCategory.accent_hex || '#DC263B',
          orbit_radius: Number(editingCategory.orbit_radius ?? 10.8),
          orbit_angle: Number(editingCategory.orbit_angle ?? 0),
          connections: editingCategory.connections || []
        })
      });
      if (alsoPublish) {
        const pub = await apiRequest<{ ok: boolean; versionNum: number }>('/api/admin/publish', {
          method: 'POST',
          body: JSON.stringify({ summary: `Updated galaxy category (${editingCategory.name})` })
        });
        onNotify(`Saved "${editingCategory.name}" & published live (v${pub.versionNum})!`);
      } else {
        onNotify(`Updated galaxy category "${editingCategory.name}" in draft.`);
      }
      await onRefresh();
      setPreviewKey((k) => k + 1);
      setEditingCategory(null);
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to save category.');
    } finally {
      setSavingCat(false);
    }
  };

  const deleteCategory = async (cat: SkillCategoryItem) => {
    setErr('');
    try {
      await apiRequest(`/api/admin/skill-categories/${cat.id}`, { method: 'DELETE' });
      await onRefresh();
      onNotify(`Deleted category "${cat.name}".`);
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to delete category.');
    }
  };

  const saveSkill = async (e: React.FormEvent, alsoPublish = false) => {
    e.preventDefault();
    if (!editingSkill) return;
    setSaving(true);
    setErr('');
    try {
      if (editingSkill.id) {
        await apiRequest(`/api/admin/skills/${editingSkill.id}`, {
          method: 'PUT',
          body: JSON.stringify(editingSkill)
        });
      } else {
        await apiRequest('/api/admin/skills', {
          method: 'POST',
          body: JSON.stringify(editingSkill)
        });
      }
      if (alsoPublish) {
        const pub = await apiRequest<{ ok: boolean; versionNum: number }>('/api/admin/publish', {
          method: 'POST',
          body: JSON.stringify({ summary: `Updated skill: ${editingSkill.name}` })
        });
        onNotify(`Saved skill "${editingSkill.name}" & published live (v${pub.versionNum})!`);
      } else {
        onNotify(`${editingSkill.id ? 'Updated' : 'Added'} skill "${editingSkill.name}" to draft.`);
      }
      await onRefresh();
      setPreviewKey((k) => k + 1);
      setEditingSkill(null);
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to save skill.');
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
    setErr('');
    try {
      await apiRequest('/api/admin/skills/reorder', {
        method: 'PUT',
        body: JSON.stringify({ ids: [...copy.map((s) => s.id), ...otherIds] })
      });
      await onRefresh();
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to reorder skills.');
    }
  };

  const findSkillReferences = (sk: SkillItem): string[] => {
    const refs: string[] = [];
    const target = sk.name.trim().toLowerCase();
    if (!target) return refs;
    projects.forEach((p) => {
      if ((p.techStack || []).some((t) => t.toLowerCase().includes(target) || target.includes(t.toLowerCase()))) {
        refs.push(`Project tech stack: ${p.title}`);
      }
    });
    milestones.forEach((m) => {
      if ((m.tags || []).some((tg) => tg.toLowerCase().includes(target))) {
        refs.push(`Journey milestone: ${m.title}`);
      }
    });
    return refs;
  };

  const confirmDeleteSkill = async () => {
    if (!deleteSkillTarget) return;
    setDeleting(true);
    setErr('');
    try {
      await apiRequest(`/api/admin/skills/${deleteSkillTarget.skill.id}`, { method: 'DELETE' });
      await onRefresh();
      onNotify(`Deleted skill "${deleteSkillTarget.skill.name}".`);
      setDeleteSkillTarget(null);
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to delete skill.');
    } finally {
      setDeleting(false);
    }
  };

  const toggleRelatedSkill = (name: string) => {
    if (!editingSkill) return;
    const cur = Array.isArray(editingSkill.relatedSkills) ? editingSkill.relatedSkills : [];
    const exists = cur.some((s) => s.toLowerCase() === name.toLowerCase());
    setEditingSkill({
      ...editingSkill,
      relatedSkills: exists ? cur.filter((s) => s.toLowerCase() !== name.toLowerCase()) : [...cur, name]
    });
  };

  const toggleProjectExample = (slug: string) => {
    if (!editingSkill) return;
    const cur = Array.isArray(editingSkill.projectExamples) ? editingSkill.projectExamples : [];
    const exists = cur.includes(slug);
    setEditingSkill({
      ...editingSkill,
      projectExamples: exists ? cur.filter((s) => s !== slug) : [...cur, slug]
    });
  };

  const toggleCategoryConnection = (slug: string) => {
    if (!editingCategory) return;
    const cur = Array.isArray(editingCategory.connections) ? editingCategory.connections : [];
    const exists = cur.includes(slug);
    setEditingCategory({
      ...editingCategory,
      connections: exists ? cur.filter((s) => s !== slug) : [...cur, slug]
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl uppercase tracking-wide">3D Skills Universe &amp; Icon Manager</h2>
          <p className="text-sm text-[#9AA2AE]">
            Manage 3D galaxy categories, planet sizes, orbital coordinates, related links, project examples, and WebGL universe effects.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setFxOpen((v) => !v)} className="cms-btn cms-btn-secondary">
            <Sliders className="w-4 h-4 text-[#DC263B]" /> 3D Universe Effects
          </button>
          <button type="button" onClick={() => setPreviewOpen((v) => !v)} className="cms-btn cms-btn-secondary">
            <Eye className="w-4 h-4 text-[#DC263B]" /> {previewOpen ? 'Hide Preview' : 'Preview Devices'}
          </button>
          {onOpenPreview && (
            <button type="button" onClick={() => onOpenPreview('#skills')} className="cms-btn cms-btn-secondary">
              <Sparkles className="w-4 h-4 text-[#DC263B]" /> Full Preview
            </button>
          )}
          <button
            type="button"
            disabled={publishing}
            onClick={publishSkillsLive}
            className="cms-btn cms-btn-secondary"
          >
            <UploadCloud className="w-4 h-4 text-[#DC263B]" />
            {publishing ? 'Publishing...' : 'Publish Changes'}
          </button>
          <button
            type="button"
            onClick={() =>
              setEditingSkill({
                category_id: categories[0]?.id || 1,
                name: '',
                description: '',
                level: 'core',
                learning_status: 'Practicing',
                proficiency: '',
                status: 'published',
                icon_name: 'code',
                icon_url: '',
                icon_fit: 'contain',
                icon_position: 'center',
                image_url: '',
                planet_size: 1.08,
                orbit_radius: 3.2,
                orbit_angle: (skills.length * 55) % 360,
                glow_intensity: 1.05,
                relatedSkills: [],
                projectExamples: [],
                isFeatured: true
              })
            }
            className="cms-btn cms-btn-primary"
          >
            <Plus className="w-4 h-4" /> Add Skill Planet
          </button>
        </div>
      </div>

      {err && <div className="rounded border border-[#DC263B]/50 bg-[#DC263B]/10 p-3 text-xs text-[#FFB3BB]">{err}</div>}

      {/* 3D Skills Universe Studio Controls */}
      {fxOpen && (
        <div className="cms-card p-5 space-y-4 border border-[#DC263B]/40">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div>
              <h3 className="font-display text-base uppercase tracking-wide flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#DC263B]" /> 3D Skills Universe Effects &amp; Motion
              </h3>
              <p className="text-xs text-[#9AA2AE]">
                Toggle individual WebGL effects and tune orbital speed. Changes sync directly to the live portfolio.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={savingFx}
                onClick={() => saveUniverseSettings(false)}
                className="cms-btn cms-btn-secondary text-xs"
              >
                <Save className="w-3.5 h-3.5" /> {savingFx ? 'Saving...' : 'Save Draft'}
              </button>
              <button
                type="button"
                disabled={savingFx}
                onClick={() => saveUniverseSettings(true)}
                className="cms-btn cms-btn-primary text-xs"
              >
                <UploadCloud className="w-3.5 h-3.5" /> Save &amp; Publish Live
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {(
              [
                ['starsEnabled', 'Starfield & Atmospheric Fog'],
                ['orbitalRingsEnabled', 'Orbital Rings & Flow Particles'],
                ['bloomEnabled', 'Crimson Glow Bloom (GPU)'],
                ['connectionsEnabled', 'Energy Constellation Lines'],
                ['radarGridEnabled', 'Holographic Radar Sweep'],
                ['particleBurstsEnabled', 'Click Shockwave & Bursts'],
                ['autoRotate', 'Auto-Orbit Camera Drift']
              ] as Array<[keyof SkillsUniverseConfig, string]>
            ).map(([k, label]) => (
              <label
                key={k}
                className="cms-subcard px-3 py-2.5 flex items-center justify-between gap-2 cursor-pointer hover:border-[#DC263B]/50"
              >
                <span className="text-xs text-[#F5F7FA]">{label}</span>
                <input
                  type="checkbox"
                  checked={Boolean(universeFx[k])}
                  onChange={(e) => setUniverseFx({ ...universeFx, [k]: e.target.checked })}
                  className="accent-[#DC263B] w-4 h-4"
                />
              </label>
            ))}
            <div className="cms-subcard px-3 py-2.5 flex flex-col justify-center">
              <label className="text-xs text-[#CBD2DC] mb-1">
                Orbit Animation Speed ({universeFx.orbitSpeed.toFixed(1)}x)
              </label>
              <input
                type="range"
                min={0.2}
                max={2.0}
                step={0.1}
                value={universeFx.orbitSpeed}
                onChange={(e) => setUniverseFx({ ...universeFx, orbitSpeed: Number(e.target.value) })}
                className="w-full accent-[#DC263B]"
              />
            </div>
          </div>
        </div>
      )}

      {/* Embedded Responsive Device Preview (Desktop / Tablet / Mobile) */}
      {previewOpen && (
        <div className="cms-card p-4 space-y-3 border border-white/15">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-sm uppercase tracking-wider text-[#F5F7FA]">
                Draft 3D Skills Universe Preview
              </h3>
              <p className="text-[11px] text-[#9AA2AE]">
                Inspect desktop, tablet, and mobile bottom-sheet layouts using live draft database state.
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {(
                [
                  ['desktop', Monitor, 'Desktop'],
                  ['tablet', Tablet, 'Tablet (768px)'],
                  ['mobile', Smartphone, 'Mobile (390px)']
                ] as const
              ).map(([vp, Icon, lbl]) => (
                <button
                  key={vp}
                  type="button"
                  onClick={() => setPreviewViewport(vp)}
                  className={`cms-btn py-1 px-2.5 text-xs ${
                    previewViewport === vp ? 'cms-btn-primary' : 'cms-btn-secondary'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" /> {lbl}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPreviewKey((k) => k + 1)}
                className="cms-btn cms-btn-secondary py-1 px-2.5 text-xs"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reload
              </button>
            </div>
          </div>
          <div className="w-full bg-[#08090C] rounded-lg border border-white/10 p-2 flex justify-center overflow-x-auto">
            <iframe
              key={previewKey}
              src={`/?preview=1&v=${previewKey}#skills`}
              title="3D Skills Universe Preview"
              className="rounded border border-white/10 bg-[#08090C] transition-all duration-200"
              style={{
                width: previewViewport === 'desktop' ? '100%' : previewViewport === 'tablet' ? '768px' : '390px',
                height: previewViewport === 'mobile' ? '640px' : '560px',
                maxWidth: '100%'
              }}
            />
          </div>
        </div>
      )}

      {/* Add Category Bar + Preset Chips */}
      <form onSubmit={addCategory} className="cms-card p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-1.5 pb-1">
          <span className="text-[11px] uppercase tracking-wider text-[#9AA2AE] mr-1">Quick Category Presets:</span>
          {PRESET_SKILL_CATEGORIES.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setCatName(preset)}
              className="text-[11px] px-2 py-0.5 rounded bg-[#08090C] border border-white/10 text-[#CBD2DC] hover:border-[#DC263B] hover:text-white transition-colors"
            >
              + {preset}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[160px]">
            <label className="block text-xs text-[#CBD2DC] mb-1">New Galaxy Category</label>
            <input
              className="cms-input"
              placeholder="e.g. Cybersecurity or Cloud"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              required
            />
          </div>
          <div className="flex-1 min-w-[160px]">
            <label className="block text-xs text-[#CBD2DC] mb-1">Category Subtitle</label>
            <input
              className="cms-input"
              placeholder="Tools and workflows"
              value={catSub}
              onChange={(e) => setCatSub(e.target.value)}
            />
          </div>
          <div className="w-full sm:w-44">
            <label className="block text-xs text-[#CBD2DC] mb-1">3D Planet Object Style</label>
            <select
              className="cms-select text-xs"
              value={catTheme}
              onChange={(e) => setCatTheme(e.target.value as GalaxyThemeType)}
            >
              {GALAXY_THEME_OPTIONS.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div className="w-full sm:w-44">
            <label className="block text-xs text-[#CBD2DC] mb-1">Custom Card Logo URL</label>
            <div className="flex gap-1.5">
              <input
                className="cms-input text-xs"
                placeholder="Logo URL or upload"
                value={catIconUrl}
                onChange={(e) => setCatIconUrl(e.target.value)}
              />
              <button
                type="button"
                onClick={() => onPickMedia('skills', (url) => setCatIconUrl(url))}
                className="cms-btn cms-btn-secondary shrink-0 px-2.5"
                title="Browse or upload logo"
              >
                <ImageIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
          <button type="submit" className="cms-btn cms-btn-secondary">
            <Plus className="w-4 h-4" /> Create Galaxy
          </button>
        </div>
      </form>

      {/* Status Filter */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-1.5">
          {(['all', 'published', 'draft'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`cms-btn py-1.5 px-3 text-xs capitalize ${
                statusFilter === st ? 'cms-btn-primary' : 'cms-btn-secondary'
              }`}
            >
              {st} Skills
            </button>
          ))}
        </div>
        <span className="text-xs text-[#9AA2AE]">
          {skills.length} total skill planets across {categories.length} 3D galaxies
        </span>
      </div>

      {/* Categories & Items */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {categories.map((cat) => {
          const allCatSkills = skills.filter((s) => s.category_id === cat.id);
          const catSkills = allCatSkills.filter((s) =>
            statusFilter === 'all' ? true : (s.status || 'published') === statusFilter
          );
          return (
            <div key={cat.id} className="cms-card p-5 space-y-3">
              <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-11 h-11 rounded-full grid place-items-center shrink-0 overflow-hidden border"
                    style={{
                      backgroundColor: `${cat.accent_hex || '#DC263B'}22`,
                      borderColor: cat.accent_hex || '#DC263B',
                      color: cat.accent_hex || '#DC263B'
                    }}
                    title={cat.icon_url ? 'Custom Logo' : `Icon: ${cat.icon_name || 'code'}`}
                  >
                    <SkillIconGlyph iconName={cat.icon_name} iconUrl={cat.icon_url} className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base uppercase tracking-wide truncate">{cat.name}</h3>
                      <span className="text-[10px] font-mono-code uppercase px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[#CBD2DC]">
                        {cat.galaxy_theme || 'programming'} · {cat.orbit_angle ?? 0}°
                      </span>
                    </div>
                    <p className="text-xs text-[#9AA2AE] truncate">{cat.subtitle}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditingCategory({ ...cat })}
                    className="cms-btn cms-btn-secondary px-2.5 py-1.5 text-xs"
                    title="Edit galaxy settings, icon & connections"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Galaxy / Edit
                  </button>
                  {allCatSkills.length === 0 && (
                    <button type="button" onClick={() => deleteCategory(cat)} className="cms-btn cms-btn-danger p-1.5">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                {catSkills.map((sk, idx) => {
                  const skStatus = sk.status || 'published';
                  const learnBadge = sk.learning_status || (sk.level === 'learning' ? 'Learning' : 'Practicing');
                  return (
                    <div key={sk.id} className="cms-subcard px-3 py-2.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-8 h-8 rounded bg-[#08090C] border border-white/10 text-[#DC263B] grid place-items-center shrink-0 overflow-hidden">
                          <SkillIconGlyph
                            iconName={sk.icon_name}
                            iconUrl={sk.icon_url}
                            iconFit={sk.icon_fit}
                            iconPosition={sk.icon_position}
                            className="w-4 h-4"
                          />
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold text-[#F5F7FA]">{sk.name}</span>
                            <span
                              className={`text-[10px] font-semibold uppercase ${
                                sk.level === 'core' ? 'text-[#F5F7FA]' : 'text-[#DC263B]'
                              }`}
                            >
                              {learnBadge}
                            </span>
                            {skStatus === 'draft' && (
                              <span className="text-[10px] font-semibold uppercase text-amber-300">Draft</span>
                            )}
                            {sk.isFeatured && <Star className="w-3 h-3 text-amber-300 fill-amber-300" />}
                          </div>
                          {sk.description && <p className="text-[11px] text-[#9AA2AE] truncate">{sk.description}</p>}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {statusFilter === 'all' && (
                          <>
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveSkill(cat.id, allCatSkills, idx, -1)}
                              className="cms-btn cms-btn-secondary p-1.5"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === allCatSkills.length - 1}
                              onClick={() => moveSkill(cat.id, allCatSkills, idx, 1)}
                              className="cms-btn cms-btn-secondary p-1.5"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => setEditingSkill({ ...sk })}
                          className="cms-btn cms-btn-secondary p-1.5"
                        >
                          <Edit3 className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteSkillTarget({ skill: sk, refs: findSkillReferences(sk) })}
                          className="cms-btn cms-btn-danger p-1.5"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
                {catSkills.length === 0 && (
                  <p className="text-xs text-[#9AA2AE] py-3">No matching skills in this galaxy.</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Category Galaxy & Icon Logo Modal */}
      {editingCategory && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => saveCategory(e, false)}
            className="cms-card w-full max-w-2xl p-6 space-y-4 max-h-[92vh] overflow-y-auto border border-white/15"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-[#DC263B]/15 border border-[#DC263B] text-[#DC263B] grid place-items-center shrink-0 overflow-hidden">
                  <SkillIconGlyph
                    iconName={editingCategory.icon_name}
                    iconUrl={editingCategory.icon_url}
                    className="w-5 h-5"
                  />
                </div>
                <div>
                  <h3 className="font-display text-lg uppercase">Edit 3D Galaxy Category</h3>
                  <p className="text-xs text-[#9AA2AE]">Configure 3D object shape, orbital placement, connected galaxies, and icon.</p>
                </div>
              </div>
              <button type="button" onClick={() => setEditingCategory(null)} className="text-[#9AA2AE] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Category Name *</label>
                <input
                  className="cms-input"
                  value={editingCategory.name || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Subtitle</label>
                <input
                  className="cms-input"
                  value={editingCategory.subtitle || ''}
                  onChange={(e) => setEditingCategory({ ...editingCategory, subtitle: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">3D Planet Object Theme</label>
                <select
                  className="cms-select text-xs"
                  value={editingCategory.galaxy_theme || 'programming'}
                  onChange={(e) =>
                    setEditingCategory({ ...editingCategory, galaxy_theme: e.target.value as GalaxyThemeType })
                  }
                >
                  {GALAXY_THEME_OPTIONS.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Galaxy Accent Color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={editingCategory.accent_hex || '#3987FF'}
                    onChange={(e) => setEditingCategory({ ...editingCategory, accent_hex: e.target.value })}
                    className="h-9 w-11 rounded bg-[#08090C] border border-white/15 cursor-pointer"
                  />
                  <input
                    className="cms-input font-mono-code text-xs"
                    value={editingCategory.accent_hex || '#3987FF'}
                    onChange={(e) => setEditingCategory({ ...editingCategory, accent_hex: e.target.value })}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                  {[
                    ['#3987FF', 'Blue'],
                    ['#20D6D2', 'Cyan'],
                    ['#A879FF', 'Violet'],
                    ['#FFC857', 'Gold'],
                    ['#DC263B', 'Crimson'],
                    ['#FF75B5', 'Pink']
                  ].map(([hex, label]) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setEditingCategory({ ...editingCategory, accent_hex: hex })}
                      className="text-[10px] px-1.5 py-0.5 rounded border border-white/15 bg-[#08090C] text-[#F5F7FA] inline-flex items-center gap-1 hover:border-white/40"
                    >
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: hex }} />
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">
                  Galaxy Orbit Distance ({Number(editingCategory.orbit_radius ?? 10.6).toFixed(1)})
                </label>
                <input
                  type="range"
                  min={6}
                  max={16}
                  step={0.2}
                  value={Number(editingCategory.orbit_radius ?? 10.6)}
                  onChange={(e) => setEditingCategory({ ...editingCategory, orbit_radius: Number(e.target.value) })}
                  className="w-full accent-[#DC263B]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">
                  Galaxy Orbit Angle ({Math.round(Number(editingCategory.orbit_angle ?? 0))}°)
                </label>
                <input
                  type="range"
                  min={0}
                  max={360}
                  step={5}
                  value={Number(editingCategory.orbit_angle ?? 0)}
                  onChange={(e) => setEditingCategory({ ...editingCategory, orbit_angle: Number(e.target.value) })}
                  className="w-full accent-[#DC263B]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1.5">Connected Category Galaxies</label>
              <div className="flex flex-wrap gap-1.5">
                {categories
                  .filter((c) => c.id !== editingCategory.id)
                  .map((peer) => {
                    const selected = (editingCategory.connections || []).includes(peer.slug);
                    return (
                      <button
                        key={peer.id}
                        type="button"
                        onClick={() => toggleCategoryConnection(peer.slug)}
                        className={`text-[11px] px-2.5 py-1 rounded border transition-colors ${
                          selected
                            ? 'bg-[#DC263B]/20 border-[#DC263B] text-white'
                            : 'bg-[#08090C] border-white/10 text-[#9AA2AE] hover:text-white'
                        }`}
                      >
                        {selected ? '✓ ' : '+ '}
                        {peer.name}
                      </button>
                    );
                  })}
              </div>
            </div>

            <SkillIconPicker
              iconName={editingCategory.icon_name || 'code'}
              iconUrl={editingCategory.icon_url || ''}
              showFitControls={false}
              onPickMedia={onPickMedia}
              onMediaUploaded={onRefresh}
              onChange={(patch) => setEditingCategory({ ...editingCategory, ...patch })}
            />

            <div className="flex flex-wrap justify-end gap-2.5 pt-2 border-t border-white/10">
              <button type="button" onClick={() => setEditingCategory(null)} className="cms-btn cms-btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={savingCat} className="cms-btn cms-btn-secondary">
                <Save className="w-4 h-4" />
                {savingCat ? 'Saving...' : 'Save Draft'}
              </button>
              <button
                type="button"
                disabled={savingCat}
                onClick={(e) => saveCategory(e, true)}
                className="cms-btn cms-btn-primary"
              >
                <UploadCloud className="w-4 h-4" />
                {savingCat ? 'Publishing...' : 'Save & Publish Live'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Individual Skill Planet Editor Modal */}
      {editingSkill && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => saveSkill(e, false)}
            className="cms-card w-full max-w-2xl p-6 space-y-4 max-h-[92vh] overflow-y-auto border border-white/15"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded bg-[#DC263B]/15 border border-[#DC263B] text-[#DC263B] grid place-items-center overflow-hidden">
                  <SkillIconGlyph
                    iconName={editingSkill.icon_name}
                    iconUrl={editingSkill.icon_url}
                    iconFit={editingSkill.icon_fit}
                    iconPosition={editingSkill.icon_position}
                    className="w-5 h-5"
                  />
                </span>
                <div>
                  <h3 className="font-display text-lg uppercase">{editingSkill.id ? 'Edit 3D Skill Planet' : 'Add New Skill Planet'}</h3>
                  <p className="text-xs text-[#9AA2AE]">Configure category, icon logo, 3D planet geometry/orbit, related links &amp; projects.</p>
                </div>
              </div>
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
                <label className="block text-xs text-[#CBD2DC] mb-1">Galaxy Category *</label>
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
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Filter Group</label>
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
                <label className="block text-xs text-[#CBD2DC] mb-1">Learning Status (No %)</label>
                <select
                  className="cms-select"
                  value={editingSkill.learning_status || (editingSkill.level === 'learning' ? 'Learning' : 'Practicing')}
                  onChange={(e) =>
                    setEditingSkill({ ...editingSkill, learning_status: e.target.value as SkillLearningStatus })
                  }
                >
                  <option value="Practicing">Practicing</option>
                  <option value="Familiar">Familiar</option>
                  <option value="Learning">Learning</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1">Visibility Status</label>
                <select
                  className="cms-select"
                  value={editingSkill.status || 'published'}
                  onChange={(e) =>
                    setEditingSkill({ ...editingSkill, status: e.target.value === 'draft' ? 'draft' : 'published' })
                  }
                >
                  <option value="published">Published (Live)</option>
                  <option value="draft">Draft (Preview Only)</option>
                </select>
              </div>
            </div>

            {/* 3D Planet Geometry & Orbit Sliders */}
            <div className="cms-subcard p-3.5 space-y-3">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-[#F5F7FA]">
                3D Planet Geometry, Orbit &amp; Glow Controls
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[#CBD2DC] mb-1">
                    Planet Size ({Number(editingSkill.planet_size ?? 1.05).toFixed(2)}x)
                  </label>
                  <input
                    type="range"
                    min={0.6}
                    max={1.8}
                    step={0.05}
                    value={Number(editingSkill.planet_size ?? 1.05)}
                    onChange={(e) => setEditingSkill({ ...editingSkill, planet_size: Number(e.target.value) })}
                    className="w-full accent-[#DC263B]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#CBD2DC] mb-1">
                    Glow Intensity ({Number(editingSkill.glow_intensity ?? 1.05).toFixed(2)}x)
                  </label>
                  <input
                    type="range"
                    min={0.3}
                    max={2.0}
                    step={0.05}
                    value={Number(editingSkill.glow_intensity ?? 1.05)}
                    onChange={(e) => setEditingSkill({ ...editingSkill, glow_intensity: Number(e.target.value) })}
                    className="w-full accent-[#DC263B]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#CBD2DC] mb-1">
                    Local Orbit Radius ({Number(editingSkill.orbit_radius ?? 3.2).toFixed(1)})
                  </label>
                  <input
                    type="range"
                    min={1.8}
                    max={6.5}
                    step={0.1}
                    value={Number(editingSkill.orbit_radius ?? 3.2)}
                    onChange={(e) => setEditingSkill({ ...editingSkill, orbit_radius: Number(e.target.value) })}
                    className="w-full accent-[#DC263B]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#CBD2DC] mb-1">
                    Orbital Position Angle ({Math.round(Number(editingSkill.orbit_angle ?? 0))}°)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={360}
                    step={5}
                    value={Number(editingSkill.orbit_angle ?? 0)}
                    onChange={(e) => setEditingSkill({ ...editingSkill, orbit_angle: Number(e.target.value) })}
                    className="w-full accent-[#DC263B]"
                  />
                </div>
              </div>
            </div>

            <SkillIconPicker
              iconName={editingSkill.icon_name || 'code'}
              iconUrl={editingSkill.icon_url || ''}
              iconFit={editingSkill.icon_fit || 'contain'}
              iconPosition={editingSkill.icon_position || 'center'}
              showFitControls={true}
              onPickMedia={onPickMedia}
              onMediaUploaded={onRefresh}
              onChange={(patch) => setEditingSkill({ ...editingSkill, ...patch })}
            />

            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Short Description (Shown in 3D Holographic Panel)</label>
              <textarea
                className="cms-textarea min-h-[70px] text-xs"
                value={editingSkill.description || ''}
                onChange={(e) => setEditingSkill({ ...editingSkill, description: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1.5">Related Skill Connections (Dynamic 3D Energy Lines)</label>
              <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-2 rounded bg-[#08090C] border border-white/10">
                {skills
                  .filter((s) => s.id !== editingSkill.id)
                  .map((peer) => {
                    const selected = (editingSkill.relatedSkills || []).some(
                      (r) => r.toLowerCase() === peer.name.toLowerCase()
                    );
                    return (
                      <button
                        key={peer.id}
                        type="button"
                        onClick={() => toggleRelatedSkill(peer.name)}
                        className={`text-[11px] px-2 py-0.5 rounded border transition-colors ${
                          selected
                            ? 'bg-[#DC263B]/20 border-[#DC263B] text-white'
                            : 'bg-[#17191E] border-white/10 text-[#9AA2AE] hover:text-white'
                        }`}
                      >
                        {selected ? '✓ ' : '+ '}
                        {peer.name}
                      </button>
                    );
                  })}
              </div>
            </div>

            {projects.length > 0 && (
              <div>
                <label className="block text-xs text-[#CBD2DC] mb-1.5">Optional Linked Portfolio Projects</label>
                <div className="flex flex-wrap gap-1.5">
                  {projects.map((p) => {
                    const selected = (editingSkill.projectExamples || []).includes(p.slug);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => toggleProjectExample(p.slug)}
                        className={`text-[11px] px-2.5 py-1 rounded border transition-colors ${
                          selected
                            ? 'bg-[#DC263B]/20 border-[#DC263B] text-white'
                            : 'bg-[#08090C] border-white/10 text-[#9AA2AE] hover:text-white'
                        }`}
                      >
                        {selected ? '✓ ' : '+ '}
                        {p.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(editingSkill.isFeatured)}
                onChange={(e) => setEditingSkill({ ...editingSkill, isFeatured: e.target.checked })}
                className="accent-[#DC263B]"
              />
              Featured skill
            </label>

            <div className="flex flex-wrap justify-end gap-2.5 pt-2 border-t border-white/10">
              <button type="button" onClick={() => setEditingSkill(null)} className="cms-btn cms-btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="cms-btn cms-btn-secondary">
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Draft'}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={(e) => saveSkill(e, true)}
                className="cms-btn cms-btn-primary"
              >
                <UploadCloud className="w-4 h-4" />
                {saving ? 'Publishing...' : 'Save & Publish Live'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Skill Reference Warning Dialog */}
      {deleteSkillTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="cms-card w-full max-w-md p-6 space-y-4 border border-[#DC263B]/50">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-[#DC263B] shrink-0 mt-0.5" />
              <div>
                <h3 className="font-display text-lg uppercase">Delete Skill?</h3>
                <p className="text-xs text-[#CBD2DC] mt-1">
                  Skill: <strong>{deleteSkillTarget.skill.name}</strong>
                </p>
              </div>
            </div>

            {deleteSkillTarget.refs.length > 0 ? (
              <div className="rounded border border-[#DC263B]/45 bg-[#DC263B]/10 p-3 space-y-1.5">
                <p className="text-xs font-semibold text-[#FFB3BB]">
                  Referenced in {deleteSkillTarget.refs.length} item(s):
                </p>
                <ul className="text-[11px] text-[#FFD5DA] list-disc pl-4 space-y-0.5 max-h-28 overflow-y-auto">
                  {deleteSkillTarget.refs.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="text-xs text-[#9AA2AE]">
                No project tech stacks or journey tags reference this skill directly. Confirm deletion to remove it from your portfolio.
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setDeleteSkillTarget(null)} className="cms-btn cms-btn-secondary">
                Cancel
              </button>
              <button type="button" disabled={deleting} onClick={confirmDeleteSkill} className="cms-btn cms-btn-danger">
                <Trash2 className="w-3.5 h-3.5" />
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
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
  onOpenPreview?: (hash?: string) => void;
}

export const JourneyPanel: React.FC<JourneyPanelProps> = ({
  milestones,
  onRefresh,
  onNotify,
  onPickMedia,
  onOpenPreview
}) => {
  const [editing, setEditing] = useState<Partial<MilestoneItem> | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const moveMilestone = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= milestones.length) return;
    const copy = [...milestones];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    setErr('');
    try {
      await apiRequest('/api/admin/milestones/reorder', {
        method: 'PUT',
        body: JSON.stringify({ ids: copy.map((m) => m.id) })
      });
      await onRefresh();
      onNotify('3D Journey staircase sequence updated.');
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to reorder milestones.');
    }
  };

  const saveMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setErr('');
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
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to save milestone.');
    } finally {
      setSaving(false);
    }
  };

  const removeMilestone = async (m: MilestoneItem) => {
    setErr('');
    try {
      await apiRequest(`/api/admin/milestones/${m.id}`, { method: 'DELETE' });
      await onRefresh();
      onNotify(`Deleted milestone "${m.title}".`);
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to delete milestone.');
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
          <button type="button" onClick={() => onOpenPreview?.('#journey')} className="cms-btn cms-btn-secondary">
            <Eye className="w-4 h-4 text-[#DC263B]" /> Preview 3D Journey
          </button>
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

      {err && <div className="rounded border border-[#DC263B]/50 bg-[#DC263B]/10 p-3 text-xs text-[#FFB3BB]">{err}</div>}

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
                onClick={() => removeMilestone(m)}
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
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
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
                    <label className="block text-xs text-[#CBD2DC] mb-1">3D Step Icon</label>
                    <select
                      className="cms-select text-xs"
                      value={editing.icon_name || 'layers'}
                      onChange={(e) => setEditing({ ...editing, icon_name: e.target.value })}
                    >
                      <option value="user">Identity Core (Orb)</option>
                      <option value="code">Code Brackets (&lt;/&gt;)</option>
                      <option value="folder">Stacked App Plates</option>
                      <option value="briefcase">Developer Laptop</option>
                      <option value="award">Achievement Trophy</option>
                      <option value="certificate">Crest Medallion</option>
                      <option value="mail">Signal Beacon</option>
                      <option value="layers">Architectural Cube</option>
                      <option value="rocket">Launch Rocket</option>
                      <option value="shield">Security Shield</option>
                      <option value="cpu">AI / Compute Core</option>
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
