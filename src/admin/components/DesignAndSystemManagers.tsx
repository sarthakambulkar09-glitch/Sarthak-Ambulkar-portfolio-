import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Crop,
  FileText,
  Globe,
  Image as ImageIcon,
  Languages,
  Palette,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Trash2,
  Type,
  Upload
} from 'lucide-react';
import { apiRequest, ApiError, formatBytes, uploadMediaFile } from '../api';
import { ImageEditorModal } from './ImageEditorModal';
import type {
  AnimationSettings,
  AppearanceSettings,
  LanguageItem,
  MediaFileItem,
  MilestoneItem,
  NavigationSettings,
  PageItem,
  ProfileSettings,
  ProjectItem,
  SeoSettings,
  TranslationItem,
  TypographySettings
} from '../types';

/* ============================================================================
   SECTION 11: TYPOGRAPHY MANAGER
   ============================================================================ */
const TYPOGRAPHY_PRESETS: Array<{ name: string; patch: Partial<TypographySettings> }> = [
  {
    name: 'Modern Minimal',
    patch: {
      preset: 'Modern Minimal',
      headingFont: 'Plus Jakarta Sans',
      bodyFont: 'Inter',
      handFont: 'Caveat',
      headingWeight: 700,
      letterSpacingEm: -0.01,
      lineHeight: 1.65
    }
  },
  {
    name: 'Futuristic',
    patch: {
      preset: 'Futuristic',
      headingFont: 'Space Grotesk',
      bodyFont: 'Plus Jakarta Sans',
      handFont: 'Caveat',
      headingWeight: 700,
      letterSpacingEm: 0.04,
      lineHeight: 1.6
    }
  },
  {
    name: 'Cinematic',
    patch: {
      preset: 'Cinematic',
      headingFont: 'Oswald',
      bodyFont: 'Plus Jakarta Sans',
      handFont: 'Caveat',
      headingWeight: 700,
      letterSpacingEm: 0.05,
      lineHeight: 1.68
    }
  },
  {
    name: 'Professional',
    patch: {
      preset: 'Professional',
      headingFont: 'Inter',
      bodyFont: 'Inter',
      handFont: 'Caveat',
      headingWeight: 600,
      letterSpacingEm: 0.0,
      lineHeight: 1.7
    }
  },
  {
    name: 'Bold Editorial',
    patch: {
      preset: 'Bold Editorial',
      headingFont: 'Oswald',
      bodyFont: 'Plus Jakarta Sans',
      handFont: 'Caveat',
      headingWeight: 700,
      letterSpacingEm: 0.02,
      lineHeight: 1.65
    }
  }
];

const BUILTIN_FONTS = ['Oswald', 'Plus Jakarta Sans', 'Space Grotesk', 'Inter', 'Caveat', 'JetBrains Mono'];

interface TypographyPanelProps {
  typography: TypographySettings;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export const TypographyPanel: React.FC<TypographyPanelProps> = ({ typography, onRefresh, onNotify }) => {
  const [form, setForm] = useState<TypographySettings>({ ...typography });
  const [saving, setSaving] = useState(false);
  const [uploadingFont, setUploadingFont] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    setForm({ ...typography });
  }, [typography]);

  const fontChoices = useMemo(() => {
    const customNames = (form.customFonts || []).map((f) => f.name);
    return [...new Set([...BUILTIN_FONTS, ...customNames])];
  }, [form.customFonts]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr('');
    try {
      await apiRequest('/api/admin/settings/typography', {
        method: 'PUT',
        body: JSON.stringify(form)
      });
      await onRefresh();
      onNotify('Typography tokens & presets saved.');
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to save typography settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleFontUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFont(true);
    setErr('');
    try {
      const uploaded = await uploadMediaFile(file, 'fonts');
      const familyName = file.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9 _-]/g, '');
      const nextFonts = [...(form.customFonts || []), { name: familyName, url: uploaded.url }];
      setForm({ ...form, customFonts: nextFonts, headingFont: familyName });
      await onRefresh();
      onNotify(`Uploaded custom font "${familyName}". Click Save Typography to apply.`);
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Font upload failed.');
    } finally {
      setUploadingFont(false);
      e.target.value = '';
    }
  };

  return (
    <form onSubmit={save} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl uppercase tracking-wide">Typography Manager</h2>
          <p className="text-sm text-[#9AA2AE]">
            Customize heading &amp; body fonts, scale, spacing, custom font uploads, and editorial presets.
          </p>
        </div>
        <button type="submit" disabled={saving} className="cms-btn cms-btn-primary">
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Typography'}
        </button>
      </div>

      {err && <div className="rounded border border-[#DC263B]/50 bg-[#DC263B]/10 p-3 text-xs text-[#FFB3BB]">{err}</div>}

      {/* 5 Presets */}
      <div className="cms-card p-5 space-y-3">
        <h3 className="font-display text-base uppercase tracking-wide">One-Click Typography Presets</h3>
        <div className="flex flex-wrap gap-2">
          {TYPOGRAPHY_PRESETS.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => setForm({ ...form, ...p.patch })}
              className={`cms-btn ${form.preset === p.name ? 'cms-btn-primary' : 'cms-btn-secondary'}`}
            >
              <Type className="w-3.5 h-3.5" /> {p.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="cms-card p-5 space-y-4">
          <h3 className="font-display text-base uppercase border-b border-white/10 pb-2">Font Families &amp; Upload</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Heading Font</label>
              <select
                className="cms-select"
                value={form.headingFont}
                onChange={(e) => setForm({ ...form, headingFont: e.target.value })}
              >
                {fontChoices.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Body Font</label>
              <select
                className="cms-select"
                value={form.bodyFont}
                onChange={(e) => setForm({ ...form, bodyFont: e.target.value })}
              >
                {fontChoices.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Handwriting Font</label>
              <select
                className="cms-select"
                value={form.handFont}
                onChange={(e) => setForm({ ...form, handFont: e.target.value })}
              >
                {fontChoices.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="cms-subcard p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold">Upload Custom Web Font</p>
              <p className="text-[11px] text-[#9AA2AE]">Supports .woff2, .woff, .ttf, .otf</p>
            </div>
            <label className="cms-btn cms-btn-secondary">
              <Upload className="w-3.5 h-3.5" />
              {uploadingFont ? 'Uploading...' : 'Upload Font File'}
              <input
                type="file"
                accept=".woff2,.woff,.ttf,.otf"
                className="hidden"
                onChange={handleFontUpload}
                disabled={uploadingFont}
              />
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Base Size ({form.baseFontSizePx}px)</label>
              <input
                type="range"
                min={14}
                max={20}
                step={0.5}
                value={form.baseFontSizePx}
                onChange={(e) => setForm({ ...form, baseFontSizePx: Number(e.target.value) })}
                className="w-full accent-[#DC263B]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Heading Weight ({form.headingWeight})</label>
              <input
                type="range"
                min={400}
                max={800}
                step={100}
                value={form.headingWeight}
                onChange={(e) => setForm({ ...form, headingWeight: Number(e.target.value) })}
                className="w-full accent-[#DC263B]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Line Height ({form.lineHeight})</label>
              <input
                type="range"
                min={1.3}
                max={2.0}
                step={0.05}
                value={form.lineHeight}
                onChange={(e) => setForm({ ...form, lineHeight: Number(e.target.value) })}
                className="w-full accent-[#DC263B]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Tracking ({form.letterSpacingEm}em)</label>
              <input
                type="range"
                min={-0.04}
                max={0.12}
                step={0.01}
                value={form.letterSpacingEm}
                onChange={(e) => setForm({ ...form, letterSpacingEm: Number(e.target.value) })}
                className="w-full accent-[#DC263B]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Mobile Scale ({form.mobileScale})</label>
              <input
                type="range"
                min={0.8}
                max={1.1}
                step={0.02}
                value={form.mobileScale}
                onChange={(e) => setForm({ ...form, mobileScale: Number(e.target.value) })}
                className="w-full accent-[#DC263B]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Text Alignment</label>
              <select
                className="cms-select"
                value={form.textAlign}
                onChange={(e) => setForm({ ...form, textAlign: e.target.value as 'left' | 'center' | 'right' })}
              >
                <option value="left">Left</option>
                <option value="center">Center</option>
                <option value="right">Right</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-1">
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Heading Color</label>
              <input
                type="color"
                className="h-9 w-full rounded bg-transparent border border-white/15 cursor-pointer"
                value={form.headingColor}
                onChange={(e) => setForm({ ...form, headingColor: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Body Color</label>
              <input
                type="color"
                className="h-9 w-full rounded bg-transparent border border-white/15 cursor-pointer"
                value={form.bodyColor}
                onChange={(e) => setForm({ ...form, bodyColor: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Accent Color</label>
              <input
                type="color"
                className="h-9 w-full rounded bg-transparent border border-white/15 cursor-pointer"
                value={form.accentColor}
                onChange={(e) => setForm({ ...form, accentColor: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* Live Specimen Preview */}
        <div className="cms-card p-5 space-y-3">
          <h3 className="font-display text-base uppercase border-b border-white/10 pb-2">Live Typography Specimen</h3>
          <div
            className="rounded-lg p-6 bg-[#F5F5F5] border border-white/15 space-y-3"
            style={{
              textAlign: form.textAlign,
              fontFamily: `"${form.bodyFont}", sans-serif`,
              fontSize: `${form.baseFontSizePx}px`,
              lineHeight: form.lineHeight
            }}
          >
            <p
              className="uppercase tracking-wider text-xs font-bold"
              style={{ color: form.accentColor }}
            >
              Design &bull; Develop &bull; Innovate
            </p>
            <h4
              style={{
                fontFamily: `"${form.headingFont}", sans-serif`,
                fontWeight: form.headingWeight,
                letterSpacing: `${form.letterSpacingEm}em`,
                color: form.headingColor,
                fontSize: '2rem',
                lineHeight: 1.15
              }}
            >
              Building Ideas. Writing Code. Creating Impact.
            </h4>
            <p style={{ color: form.bodyColor, fontWeight: form.bodyWeight }}>
              I&apos;m Sarthak Ambulkar, a B.Tech Computer Engineering student exploring Web Development, AI/ML, and
              Cybersecurity.
            </p>
            <p style={{ fontFamily: `"${form.handFont}", cursive`, fontSize: '1.4rem', color: form.accentColor }}>
              Learn &bull; Build &bull; Explore
            </p>
          </div>
        </div>
      </div>
    </form>
  );
};

/* ============================================================================
   SECTION 12: LANGUAGE & NON-DESTRUCTIVE TRANSLATION MANAGER
   ============================================================================ */
interface LanguagesPanelProps {
  languages: LanguageItem[];
  translations: TranslationItem[];
  profile: ProfileSettings;
  pages: PageItem[];
  projects: ProjectItem[];
  milestones: MilestoneItem[];
  navigation: NavigationSettings;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

const PRESET_LANGS = [
  { code: 'hi', name: 'Hindi', native_name: 'हिन्दी' },
  { code: 'mr', name: 'Marathi', native_name: 'मराठी' },
  { code: 'es', name: 'Spanish', native_name: 'Español' },
  { code: 'fr', name: 'French', native_name: 'Français' },
  { code: 'de', name: 'German', native_name: 'Deutsch' },
  { code: 'ja', name: 'Japanese', native_name: '日本語' }
];

export const LanguagesPanel: React.FC<LanguagesPanelProps> = ({
  languages,
  translations,
  profile,
  pages,
  projects,
  milestones,
  navigation,
  onRefresh,
  onNotify
}) => {
  const [selectedLang, setSelectedLang] = useState<string>(languages.find((l) => l.code !== 'en')?.code || 'en');
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newNative, setNewNative] = useState('');
  const [draftValues, setDraftValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const translatableRows = useMemo(() => {
    const rows: Array<{ key: string; entity_type: string; entity_id: string; field_key: string; label: string; original: string }> = [
      { key: 'profile:main:headline', entity_type: 'profile', entity_id: 'main', field_key: 'headline', label: 'Hero Headline', original: profile.headline },
      { key: 'profile:main:heroIntro', entity_type: 'profile', entity_id: 'main', field_key: 'heroIntro', label: 'Hero Introduction', original: profile.heroIntro },
      { key: 'profile:main:aboutTitle', entity_type: 'profile', entity_id: 'main', field_key: 'aboutTitle', label: 'About Section Title', original: profile.aboutTitle },
      { key: 'profile:main:aboutQuote', entity_type: 'profile', entity_id: 'main', field_key: 'aboutQuote', label: 'About Quote', original: profile.aboutQuote },
      { key: 'profile:main:aboutBioPrimary', entity_type: 'profile', entity_id: 'main', field_key: 'aboutBioPrimary', label: 'About Bio 1', original: profile.aboutBioPrimary },
      { key: 'profile:main:aboutBioSecondary', entity_type: 'profile', entity_id: 'main', field_key: 'aboutBioSecondary', label: 'About Bio 2', original: profile.aboutBioSecondary },
      { key: 'nav:main:ctaLabel', entity_type: 'nav', entity_id: 'main', field_key: 'ctaLabel', label: 'Header CTA Button', original: navigation.ctaLabel }
    ];
    (navigation.items || []).forEach((item) => {
      rows.push({
        key: `nav:${item.id}:label`,
        entity_type: 'nav',
        entity_id: item.id,
        field_key: 'label',
        label: `Nav Link (${item.id})`,
        original: item.label
      });
    });
    pages.forEach((p) => {
      rows.push({
        key: `page:${p.slug}:hero_title`,
        entity_type: 'page',
        entity_id: p.slug,
        field_key: 'hero_title',
        label: `Section Heading (${p.slug})`,
        original: p.hero_title
      });
    });
    projects.forEach((pr) => {
      rows.push({
        key: `project:${pr.slug}:title`,
        entity_type: 'project',
        entity_id: pr.slug,
        field_key: 'title',
        label: `Project Title (${pr.slug})`,
        original: pr.title
      });
      rows.push({
        key: `project:${pr.slug}:short_desc`,
        entity_type: 'project',
        entity_id: pr.slug,
        field_key: 'short_desc',
        label: `Project Summary (${pr.slug})`,
        original: pr.short_desc
      });
    });
    milestones.forEach((m) => {
      rows.push({
        key: `milestone:${m.slug}:title`,
        entity_type: 'milestone',
        entity_id: m.slug,
        field_key: 'title',
        label: `Journey Step (${m.slug})`,
        original: m.title
      });
    });
    return rows;
  }, [profile, pages, projects, milestones, navigation]);

  const savedMap = useMemo(() => {
    const map: Record<string, string> = {};
    translations.forEach((t) => {
      if (t.lang_code === selectedLang) {
        map[`${t.entity_type}:${t.entity_id}:${t.field_key}`] = t.value;
      }
    });
    return map;
  }, [translations, selectedLang]);

  const addLang = async (code: string, name: string, nativeName: string) => {
    setErr('');
    try {
      await apiRequest('/api/admin/languages', {
        method: 'POST',
        body: JSON.stringify({ code, name, native_name: nativeName })
      });
      await onRefresh();
      setSelectedLang(code);
      onNotify(`Added language ${name} (${code}).`);
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to add language.');
    }
  };

  const saveTranslations = async () => {
    if (selectedLang === 'en') return;
    setSaving(true);
    setErr('');
    try {
      const entries = translatableRows.map((row) => ({
        lang_code: selectedLang,
        entity_type: row.entity_type,
        entity_id: row.entity_id,
        field_key: row.field_key,
        value: draftValues[row.key] !== undefined ? draftValues[row.key] : savedMap[row.key] || ''
      }));
      await apiRequest('/api/admin/translations', {
        method: 'PUT',
        body: JSON.stringify({ entries })
      });
      setDraftValues({});
      await onRefresh();
      onNotify(`Saved ${selectedLang.toUpperCase()} translations without modifying English source.`);
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to save translations.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl uppercase tracking-wide">Language &amp; Translation Manager</h2>
        <p className="text-sm text-[#9AA2AE]">
          Add languages cleanly in the separate translation layer without overwriting your original English content.
        </p>
      </div>

      {err && <div className="rounded border border-[#DC263B]/50 bg-[#DC263B]/10 p-3 text-xs text-[#FFB3BB]">{err}</div>}

      {/* Add & Switch Languages */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="cms-card p-5 space-y-3">
          <h3 className="font-display text-base uppercase border-b border-white/10 pb-2">Configured Languages</h3>
          <div className="space-y-2">
            {languages.map((lang) => {
              const filled =
                lang.code === 'en'
                  ? translatableRows.length
                  : translations.filter((t) => t.lang_code === lang.code && t.value.trim()).length;
              const pct = Math.min(100, Math.round((filled / Math.max(1, translatableRows.length)) * 100));
              return (
                <div key={lang.code} className="cms-subcard p-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-code text-xs uppercase font-bold text-[#DC263B]">{lang.code}</span>
                      <span className="text-xs font-semibold">
                        {lang.name} ({lang.native_name})
                      </span>
                      {lang.isDefault && <span className="text-[10px] text-emerald-400 font-semibold uppercase">Default</span>}
                    </div>
                    <p className="text-[11px] text-[#9AA2AE] mt-1 tabular-nums">Translation coverage: {pct}%</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {!lang.isDefault && (
                      <button
                        type="button"
                        onClick={async () => {
                          setErr('');
                          try {
                            await apiRequest(`/api/admin/languages/${lang.code}`, {
                              method: 'PUT',
                              body: JSON.stringify({ isDefault: true })
                            });
                            await onRefresh();
                            onNotify(`${lang.name} set as default language.`);
                          } catch (e2) {
                            setErr(e2 instanceof ApiError ? e2.message : 'Unable to set default language.');
                          }
                        }}
                        className="cms-btn cms-btn-secondary text-xs"
                      >
                        Set Default
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        setErr('');
                        try {
                          await apiRequest(`/api/admin/languages/${lang.code}`, {
                            method: 'PUT',
                            body: JSON.stringify({ isActive: !lang.isActive })
                          });
                          await onRefresh();
                        } catch (e2) {
                          setErr(e2 instanceof ApiError ? e2.message : 'Unable to update language status.');
                        }
                      }}
                      className="cms-btn cms-btn-secondary text-xs"
                    >
                      {lang.isActive ? 'Active' : 'Inactive'}
                    </button>
                    {lang.code !== 'en' && (
                      <button
                        type="button"
                        onClick={async () => {
                          setErr('');
                          try {
                            await apiRequest(`/api/admin/languages/${lang.code}`, { method: 'DELETE' });
                            if (selectedLang === lang.code) setSelectedLang('en');
                            await onRefresh();
                            onNotify(`Removed language ${lang.name}.`);
                          } catch (e2) {
                            setErr(e2 instanceof ApiError ? e2.message : 'Unable to remove language.');
                          }
                        }}
                        className="cms-btn cms-btn-danger p-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="cms-card p-5 space-y-4">
          <h3 className="font-display text-base uppercase border-b border-white/10 pb-2">Add Language</h3>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_LANGS.map((pl) => (
              <button
                key={pl.code}
                type="button"
                onClick={() => addLang(pl.code, pl.name, pl.native_name)}
                className="cms-btn cms-btn-secondary text-xs"
              >
                <Plus className="w-3 h-3" /> {pl.name}
              </button>
            ))}
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newCode.trim() || !newName.trim()) return;
              await addLang(newCode.trim().toLowerCase(), newName.trim(), newNative.trim() || newName.trim());
              setNewCode('');
              setNewName('');
              setNewNative('');
            }}
            className="grid grid-cols-3 gap-2 pt-2"
          >
            <input
              className="cms-input text-xs font-mono-code"
              placeholder="Code (e.g. pt)"
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              required
            />
            <input
              className="cms-input text-xs"
              placeholder="Name (Portuguese)"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              required
            />
            <button type="submit" className="cms-btn cms-btn-primary text-xs">
              Add Custom
            </button>
          </form>
        </div>
      </div>

      {/* Translation Editor */}
      <div className="cms-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div className="flex items-center gap-3">
            <Languages className="w-4 h-4 text-[#DC263B]" />
            <h3 className="font-display text-base uppercase">Side-by-Side Translation Editor</h3>
            <select
              className="cms-select w-auto text-xs"
              value={selectedLang}
              onChange={(e) => {
                setSelectedLang(e.target.value);
                setDraftValues({});
              }}
            >
              {languages.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.name} ({l.code})
                </option>
              ))}
            </select>
          </div>
          {selectedLang !== 'en' && (
            <button type="button" disabled={saving} onClick={saveTranslations} className="cms-btn cms-btn-primary">
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : `Save ${selectedLang.toUpperCase()} Translations`}
            </button>
          )}
        </div>

        {selectedLang === 'en' ? (
          <p className="text-xs text-[#9AA2AE] py-4">
            English (<code className="font-mono-code">en</code>) is the canonical source language edited directly inside About Me, Projects, Skills, and Pages managers. Select another language above to add localized overrides.
          </p>
        ) : (
          <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
            {translatableRows.map((row) => {
              const val = draftValues[row.key] !== undefined ? draftValues[row.key] : savedMap[row.key] || '';
              return (
                <div key={row.key} className="cms-subcard p-3 grid grid-cols-1 md:grid-cols-2 gap-3 items-start">
                  <div>
                    <p className="text-[11px] font-semibold text-[#DC263B]">{row.label}</p>
                    <p className="text-xs text-[#CBD2DC] mt-0.5">{row.original || '—'}</p>
                  </div>
                  <input
                    className="cms-input text-xs"
                    placeholder={`Translate into ${selectedLang.toUpperCase()}...`}
                    value={val}
                    onChange={(e) => setDraftValues({ ...draftValues, [row.key]: e.target.value })}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   SECTION 13: MEDIA LIBRARY MANAGER
   ============================================================================ */
const MEDIA_FOLDERS = [
  { id: 'profile', label: 'Profile Images' },
  { id: 'projects', label: 'Project Images' },
  { id: 'screenshots', label: 'Project Screenshots' },
  { id: 'skills', label: 'Skill Icons' },
  { id: 'certifications', label: 'Certificates' },
  { id: 'journey', label: 'Journey Images' },
  { id: 'achievements', label: 'Achievement Images' },
  { id: 'fonts', label: 'Custom Fonts' },
  { id: 'general', label: 'Other Media' }
];

interface MediaPanelProps {
  mediaFiles: MediaFileItem[];
  mediaUsage?: Record<string, string[]>;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export const MediaPanel: React.FC<MediaPanelProps> = ({ mediaFiles, mediaUsage = {}, onRefresh, onNotify }) => {
  const [folder, setFolder] = useState('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'images' | 'icons' | 'documents' | 'unused'>('all');
  const [uploadFolder, setUploadFolder] = useState('general');
  const [search, setSearch] = useState('');
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState('');
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [editing, setEditing] = useState<MediaFileItem | null>(null);
  const [cropTarget, setCropTarget] = useState<MediaFileItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ item: MediaFileItem; usedBy: string[] } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const [replaceTargetId, setReplaceTargetId] = useState<number>(0);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mediaFiles.filter((m) => {
      if (folder !== 'all' && m.folder !== folder) return false;
      const usedBy = mediaUsage[m.url] || [];
      if (typeFilter === 'images' && !m.mime_type.startsWith('image/')) return false;
      if (typeFilter === 'icons' && m.folder !== 'skills' && m.mime_type !== 'image/svg+xml') return false;
      if (typeFilter === 'documents' && m.mime_type.startsWith('image/')) return false;
      if (typeFilter === 'unused' && usedBy.length > 0) return false;
      if (!q) return true;
      return (
        m.original_name.toLowerCase().includes(q) ||
        m.alt_text.toLowerCase().includes(q) ||
        m.url.toLowerCase().includes(q) ||
        usedBy.some((u) => u.toLowerCase().includes(q))
      );
    });
  }, [mediaFiles, mediaUsage, folder, typeFilter, search]);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setErr('');
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        await uploadMediaFile(file, uploadFolder);
      }
      await onRefresh();
      onNotify(`Uploaded ${files.length} file(s) to "${uploadFolder}".`);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const confirmDeleteMedia = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const qs = deleteTarget.usedBy.length > 0 ? '?force=1' : '';
      await apiRequest(`/api/admin/media/${deleteTarget.item.id}${qs}`, { method: 'DELETE' });
      await onRefresh();
      onNotify(`Deleted "${deleteTarget.item.original_name}".`);
      setDeleteTarget(null);
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Unable to delete file.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl uppercase tracking-wide">Global Media Library</h2>
          <p className="text-sm text-[#9AA2AE]">
            Organize portfolio photos, project screenshots, skill icons, and certificates with usage tracking and non-destructive image cropping.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            className="cms-select w-auto text-xs"
            value={uploadFolder}
            onChange={(e) => setUploadFolder(e.target.value)}
          >
            {MEDIA_FOLDERS.map((f) => (
              <option key={f.id} value={f.id}>
                Upload to: {f.label}
              </option>
            ))}
          </select>
          <label className="cms-btn cms-btn-primary">
            <Upload className="w-4 h-4" />
            {uploading ? 'Uploading...' : 'Upload Files'}
            <input
              type="file"
              multiple
              accept="image/*,.pdf,.woff2,.woff,.ttf,.otf"
              onChange={(e) => handleFiles(e.target.files)}
              className="hidden"
              disabled={uploading}
            />
          </label>
        </div>
      </div>

      {err && <div className="rounded border border-[#DC263B]/50 bg-[#DC263B]/10 p-3 text-xs text-[#FFB3BB]">{err}</div>}

      <div className="cms-card p-3.5 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#9AA2AE] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            className="cms-input pl-9"
            placeholder="Search files, alt text, or where used..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'images', 'icons', 'documents', 'unused'] as const).map((tf) => (
            <button
              key={tf}
              type="button"
              onClick={() => setTypeFilter(tf)}
              className={`cms-btn py-1.5 px-2.5 text-xs capitalize ${
                typeFilter === tf ? 'cms-btn-primary' : 'cms-btn-secondary'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
        <select className="cms-select w-auto" value={folder} onChange={(e) => setFolder(e.target.value)}>
          <option value="all">All Folders</option>
          {MEDIA_FOLDERS.map((f) => (
            <option key={f.id} value={f.id}>
              {f.label}
            </option>
          ))}
        </select>
      </div>

      <input
        ref={replaceInputRef}
        type="file"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f || !replaceTargetId) return;
          setErr('');
          try {
            const targetItem = mediaFiles.find((m) => m.id === replaceTargetId);
            await uploadMediaFile(f, targetItem?.folder || uploadFolder, targetItem?.alt_text || '', replaceTargetId);
            await onRefresh();
            onNotify('Asset file replaced cleanly.');
          } catch (e2) {
            setErr(e2 instanceof ApiError ? e2.message : 'Replace failed.');
          } finally {
            if (replaceInputRef.current) replaceInputRef.current.value = '';
          }
        }}
      />

      {filtered.length === 0 ? (
        <div className="cms-card p-10 text-center text-sm text-[#9AA2AE]">
          No media assets match your current filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {filtered.map((m) => {
            const isImg = m.mime_type.startsWith('image/');
            const canCrop = isImg && m.mime_type !== 'image/svg+xml';
            const usedBy = mediaUsage[m.url] || [];
            const uploadedDate = m.created_at ? new Date(m.created_at).toLocaleDateString() : '';
            return (
              <div key={m.id} className="cms-card p-3 space-y-2.5 flex flex-col">
                <div className="relative aspect-[16/10] rounded bg-[#08090C] overflow-hidden grid place-items-center border border-white/5">
                  {isImg ? (
                    <img src={m.url} alt={m.alt_text || m.original_name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-center p-3">
                      <FileText className="w-8 h-8 mx-auto text-[#9AA2AE] mb-1" />
                      <span className="text-[11px] font-mono-code text-[#9AA2AE]">{m.mime_type}</span>
                    </div>
                  )}
                  <span
                    className={`absolute top-1.5 right-1.5 text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                      usedBy.length > 0
                        ? 'bg-emerald-500/85 text-white'
                        : 'bg-black/75 text-[#CBD2DC] border border-white/15'
                    }`}
                    title={usedBy.length > 0 ? usedBy.join('\n') : 'Not currently referenced in any section'}
                  >
                    {usedBy.length > 0 ? `Used (${usedBy.length})` : 'Unused'}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold truncate">{m.original_name}</p>
                  <p className="text-[11px] text-[#9AA2AE] truncate">{m.alt_text || 'No alt text'}</p>
                  <p className="text-[11px] font-mono-code text-[#9AA2AE] mt-1">
                    {m.folder} &middot; {formatBytes(m.size_bytes)}
                    {m.width && m.height ? ` · ${m.width}×${m.height}` : ''}
                  </p>
                  <p className="text-[10px] text-[#9AA2AE] mt-0.5 truncate">
                    {m.mime_type} {uploadedDate ? `· ${uploadedDate}` : ''}
                  </p>
                  {usedBy.length > 0 && (
                    <p className="text-[10px] text-emerald-300 mt-1 truncate" title={usedBy.join(', ')}>
                      Used in: {usedBy[0]}
                      {usedBy.length > 1 ? ` +${usedBy.length - 1}` : ''}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1.5 border-t border-white/10">
                  <button
                    type="button"
                    onClick={async () => {
                      if (navigator.clipboard) {
                        await navigator.clipboard.writeText(m.url);
                        setCopiedId(m.id);
                        window.setTimeout(() => setCopiedId(null), 1600);
                      }
                    }}
                    className="cms-btn cms-btn-secondary py-1 px-2 text-[11px]"
                    title="Copy asset URL"
                  >
                    {copiedId === m.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    URL
                  </button>
                  {canCrop && (
                    <button
                      type="button"
                      onClick={() => setCropTarget(m)}
                      className="cms-btn cms-btn-secondary py-1 px-2 text-[11px]"
                      title="Crop & reposition copy"
                    >
                      <Crop className="w-3 h-3 text-[#DC263B]" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setEditing({ ...m })}
                    className="cms-btn cms-btn-secondary py-1 px-2 text-[11px]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setReplaceTargetId(m.id);
                      replaceInputRef.current?.click();
                    }}
                    className="cms-btn cms-btn-secondary py-1 px-2 text-[11px]"
                    title="Replace underlying file"
                  >
                    <RefreshCw className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget({ item: m, usedBy })}
                    className="cms-btn cms-btn-danger py-1 px-2 text-[11px] ml-auto"
                    title="Delete asset"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setErr('');
              try {
                await apiRequest(`/api/admin/media/${editing.id}`, {
                  method: 'PUT',
                  body: JSON.stringify(editing)
                });
                await onRefresh();
                setEditing(null);
                onNotify('Updated asset metadata.');
              } catch (e2) {
                setErr(e2 instanceof ApiError ? e2.message : 'Unable to update asset metadata.');
              }
            }}
            className="cms-card w-full max-w-md p-6 space-y-4 border border-white/15"
          >
            <h3 className="font-display text-lg uppercase">Edit Media Details</h3>
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Display Name</label>
              <input
                className="cms-input"
                value={editing.original_name}
                onChange={(e) => setEditing({ ...editing, original_name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Alt Text (Accessibility &amp; SEO)</label>
              <input
                className="cms-input"
                value={editing.alt_text}
                onChange={(e) => setEditing({ ...editing, alt_text: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Folder</label>
              <select
                className="cms-select"
                value={editing.folder}
                onChange={(e) => setEditing({ ...editing, folder: e.target.value })}
              >
                {MEDIA_FOLDERS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(null)} className="cms-btn cms-btn-secondary">
                Cancel
              </button>
              <button type="submit" className="cms-btn cms-btn-primary">
                Save Metadata
              </button>
            </div>
          </form>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="cms-card w-full max-w-md p-6 space-y-4 border border-[#DC263B]/50">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-[#DC263B] shrink-0 mt-0.5" />
              <div>
                <h3 className="font-display text-lg uppercase">Delete Media Asset?</h3>
                <p className="text-xs text-[#CBD2DC] mt-1">
                  File: <strong>{deleteTarget.item.original_name}</strong>
                </p>
              </div>
            </div>

            {deleteTarget.usedBy.length > 0 ? (
              <div className="rounded border border-[#DC263B]/45 bg-[#DC263B]/10 p-3 space-y-1.5">
                <p className="text-xs font-semibold text-[#FFB3BB]">
                  Warning: This asset is currently in use ({deleteTarget.usedBy.length} reference{deleteTarget.usedBy.length > 1 ? 's' : ''}):
                </p>
                <ul className="text-[11px] text-[#FFD5DA] list-disc pl-4 space-y-0.5 max-h-28 overflow-y-auto">
                  {deleteTarget.usedBy.map((ref, idx) => (
                    <li key={idx}>{ref}</li>
                  ))}
                </ul>
                <p className="text-[11px] text-[#CBD2DC] pt-1">
                  Deleting it may leave broken images until replaced in those sections.
                </p>
              </div>
            ) : (
              <p className="text-xs text-[#9AA2AE]">
                This asset is not currently referenced by any portfolio item. Deleting it permanently removes the file from storage.
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setDeleteTarget(null)} className="cms-btn cms-btn-secondary">
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDeleteMedia}
                className="cms-btn cms-btn-danger"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {deleting ? 'Deleting...' : deleteTarget.usedBy.length > 0 ? 'Delete Anyway' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ImageEditorModal
        open={Boolean(cropTarget)}
        imageUrl={cropTarget?.url || ''}
        altText={cropTarget?.alt_text || cropTarget?.original_name || ''}
        defaultFolder={cropTarget?.folder || 'general'}
        title={`Crop Copy: ${cropTarget?.original_name || ''}`}
        onClose={() => setCropTarget(null)}
        onMediaUploaded={onRefresh}
        onSaved={(newUrl) => {
          onNotify(`Saved cropped copy to Media Library (${newUrl}).`);
        }}
      />
    </div>
  );
};

/* ============================================================================
   SECTION 15: THEME CUSTOMIZATION
   ============================================================================ */
const DEFAULT_APPEARANCE: AppearanceSettings = {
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
};

interface ThemePanelProps {
  appearance: AppearanceSettings;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export const ThemePanel: React.FC<ThemePanelProps> = ({ appearance, onRefresh, onNotify }) => {
  const [form, setForm] = useState<AppearanceSettings>({ ...appearance });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    setForm({ ...appearance });
  }, [appearance]);

  const save = async (next: AppearanceSettings = form) => {
    setSaving(true);
    setErr('');
    try {
      await apiRequest('/api/admin/settings/appearance', {
        method: 'PUT',
        body: JSON.stringify(next)
      });
      await onRefresh();
      onNotify('Theme & visual tokens saved.');
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to save theme settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl uppercase tracking-wide">Theme &amp; Visual Customization</h2>
          <p className="text-sm text-[#9AA2AE]">
            Fine-tune palette colors, card radius, shadow intensity, section spacing, and button style.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setForm({ ...DEFAULT_APPEARANCE });
              save(DEFAULT_APPEARANCE);
            }}
            className="cms-btn cms-btn-secondary"
          >
            <RotateCcw className="w-4 h-4" /> Reset Defaults
          </button>
          <button type="button" disabled={saving} onClick={() => save()} className="cms-btn cms-btn-primary">
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Theme'}
          </button>
        </div>
      </div>

      {err && <div className="rounded border border-[#DC263B]/50 bg-[#DC263B]/10 p-3 text-xs text-[#FFB3BB]">{err}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="cms-card p-5 space-y-4">
          <h3 className="font-display text-base uppercase border-b border-white/10 pb-2 flex items-center gap-2">
            <Palette className="w-4 h-4 text-[#DC263B]" /> Color Palette Tokens
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {(
              [
                ['crimsonPrimary', 'Crimson Accent'],
                ['darkBg', 'Main Dark Bg'],
                ['charcoalSurface', 'Deep Charcoal'],
                ['graphiteBorder', 'Graphite Grey'],
                ['arcticText', 'Arctic Text'],
                ['lightBg', 'Paper Surface']
              ] as const
            ).map(([k, label]) => (
              <div key={k} className="cms-subcard p-2.5">
                <label className="block text-[11px] text-[#CBD2DC] mb-1.5">{label}</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    className="h-8 w-10 rounded bg-transparent border border-white/15 cursor-pointer"
                    value={form[k]}
                    onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                  />
                  <span className="font-mono-code text-[11px] text-[#9AA2AE]">{form[k]}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="cms-card p-5 space-y-4">
          <h3 className="font-display text-base uppercase border-b border-white/10 pb-2">Geometry, Shadows &amp; Layout</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Card Border Radius ({form.cardRadiusPx}px)</label>
              <input
                type="range"
                min={4}
                max={28}
                value={form.cardRadiusPx}
                onChange={(e) => setForm({ ...form, cardRadiusPx: Number(e.target.value) })}
                className="w-full accent-[#DC263B]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Section Padding ({form.sectionSpacingPx}px)</label>
              <input
                type="range"
                min={52}
                max={130}
                step={4}
                value={form.sectionSpacingPx}
                onChange={(e) => setForm({ ...form, sectionSpacingPx: Number(e.target.value) })}
                className="w-full accent-[#DC263B]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Glow Intensity ({form.glowIntensity}x)</label>
              <input
                type="range"
                min={0}
                max={1.8}
                step={0.1}
                value={form.glowIntensity}
                onChange={(e) => setForm({ ...form, glowIntensity: Number(e.target.value) })}
                className="w-full accent-[#DC263B]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Primary Button Style</label>
              <select
                className="cms-select"
                value={form.buttonStyle}
                onChange={(e) => setForm({ ...form, buttonStyle: e.target.value as 'solid' | 'outline' | 'angular' })}
              >
                <option value="solid">Solid Filled</option>
                <option value="outline">Crisp Outline</option>
                <option value="angular">Sharp Architectural</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 pt-2">
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={form.navBlur}
                onChange={(e) => setForm({ ...form, navBlur: e.target.checked })}
                className="accent-[#DC263B]"
              />
              Navbar backdrop blur
            </label>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={form.showLanguageSwitcher}
                onChange={(e) => setForm({ ...form, showLanguageSwitcher: e.target.checked })}
                className="accent-[#DC263B]"
              />
              Show Language Switcher in header (when multiple languages active)
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   SECTION 16: ANIMATION CONTROLS
   ============================================================================ */
interface AnimationsPanelProps {
  animations: AnimationSettings;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export const AnimationsPanel: React.FC<AnimationsPanelProps> = ({ animations, onRefresh, onNotify }) => {
  const [form, setForm] = useState<AnimationSettings>({ ...animations });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    setForm({ ...animations });
  }, [animations]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr('');
    try {
      await apiRequest('/api/admin/settings/animations', {
        method: 'PUT',
        body: JSON.stringify(form)
      });
      await onRefresh();
      onNotify('Portfolio animation controls updated.');
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to save animation controls.');
    } finally {
      setSaving(false);
    }
  };

  const toggles: Array<[keyof AnimationSettings, string, string]> = [
    ['loaderEnabled', '3D Identity Kinetic Loader', 'Opening SA metallic typography sequence before hero entrance'],
    ['scrollReveal', 'Scroll Reveal Transitions', 'Fade & rise reveal animations for section cards'],
    ['cardTilt', 'Project Card 3D Tilt', 'Cursor-responsive 3D perspective tilt on project cards'],
    ['scrambleText', 'Kinetic Heading Scramble', 'Subtle digital scramble-in on headings'],
    ['particleField', 'Ambient Background Particles', 'Interactive particle field layer behind sections'],
    ['spatialZoom', 'Spatial Depth Zoom Cards', 'Smooth focus zoom transitions on showcase cards'],
    ['stardustTrail', '3D Journey Digital Stardust', 'Glowing particle trail tracing the 3D staircase path'],
    ['journeyAutoTour', '3D Journey Auto-Tour Default', 'Continuous orbital cinematic tour when journey loads'],
    ['journeyAudioCues', 'Milestone Audio Chimes', 'Soft synthesized digital chime on platform focus/drawer open'],
    ['characterMotion', 'Floating Doodles & Character Drift', 'Subtle ambient drift on background symbols and stickers']
  ];

  return (
    <form onSubmit={save} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl uppercase tracking-wide">Animation Controls</h2>
          <p className="text-sm text-[#9AA2AE]">
            Toggle 3D journey tours, kinetic loader, stardust trail, audio cues, and motion intensity.
          </p>
        </div>
        <button type="submit" disabled={saving} className="cms-btn cms-btn-primary">
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Animation Controls'}
        </button>
      </div>

      {err && <div className="rounded border border-[#DC263B]/50 bg-[#DC263B]/10 p-3 text-xs text-[#FFB3BB]">{err}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {toggles.map(([key, title, desc]) => (
          <label key={key} className="cms-card p-4 flex items-start justify-between gap-4 cursor-pointer hover:border-[#DC263B]/50">
            <div>
              <p className="text-xs font-semibold text-[#F5F7FA] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#DC263B]" /> {title}
              </p>
              <p className="text-[11px] text-[#9AA2AE] mt-1">{desc}</p>
            </div>
            <input
              type="checkbox"
              checked={Boolean(form[key])}
              onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
              className="accent-[#DC263B] w-4 h-4 mt-1 shrink-0"
            />
          </label>
        ))}
      </div>

      <div className="cms-card p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs text-[#CBD2DC] mb-1">Global Motion Speed ({form.animationSpeed}x)</label>
          <input
            type="range"
            min={0.5}
            max={1.8}
            step={0.1}
            value={form.animationSpeed}
            onChange={(e) => setForm({ ...form, animationSpeed: Number(e.target.value) })}
            className="w-full accent-[#DC263B]"
          />
        </div>
        <div>
          <label className="block text-xs text-[#CBD2DC] mb-1">Parallax Depth ({form.parallaxIntensity}x)</label>
          <input
            type="range"
            min={0}
            max={1.8}
            step={0.1}
            value={form.parallaxIntensity}
            onChange={(e) => setForm({ ...form, parallaxIntensity: Number(e.target.value) })}
            className="w-full accent-[#DC263B]"
          />
        </div>
        <div>
          <label className="block text-xs text-[#CBD2DC] mb-1">FX Glow Intensity ({form.glowIntensity}x)</label>
          <input
            type="range"
            min={0}
            max={1.8}
            step={0.1}
            value={form.glowIntensity}
            onChange={(e) => setForm({ ...form, glowIntensity: Number(e.target.value) })}
            className="w-full accent-[#DC263B]"
          />
        </div>
      </div>
    </form>
  );
};

/* ============================================================================
   SECTION 17: SEO & NAVIGATION SETTINGS
   ============================================================================ */
interface SeoNavPanelProps {
  seo: SeoSettings;
  navigation: NavigationSettings;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
  onPickMedia: (folder: string, cb: (url: string) => void) => void;
}

export const SeoNavPanel: React.FC<SeoNavPanelProps> = ({
  seo,
  navigation,
  onRefresh,
  onNotify,
  onPickMedia
}) => {
  const [seoForm, setSeoForm] = useState<SeoSettings>({ ...seo });
  const [navForm, setNavForm] = useState<NavigationSettings>({ ...navigation, items: [...(navigation.items || [])] });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    setSeoForm({ ...seo });
  }, [seo]);

  useEffect(() => {
    setNavForm({ ...navigation, items: [...(navigation.items || [])] });
  }, [navigation]);

  const saveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr('');
    try {
      await apiRequest('/api/admin/settings/seo', { method: 'PUT', body: JSON.stringify(seoForm) });
      await apiRequest('/api/admin/settings/navigation', { method: 'PUT', body: JSON.stringify(navForm) });
      await onRefresh();
      onNotify('SEO metadata & Navigation settings saved.');
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to save SEO & Navigation settings.');
    } finally {
      setSaving(false);
    }
  };

  const moveNav = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= navForm.items.length) return;
    const copy = [...navForm.items];
    const [rem] = copy.splice(idx, 1);
    copy.splice(target, 0, rem);
    setNavForm({ ...navForm, items: copy.map((it, i) => ({ ...it, order: i })) });
  };

  return (
    <form onSubmit={saveAll} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl uppercase tracking-wide">SEO &amp; Navigation Settings</h2>
          <p className="text-sm text-[#9AA2AE]">
            Manage search engine meta tags, OpenGraph social preview cards, navigation links, and footer branding.
          </p>
        </div>
        <button type="submit" disabled={saving} className="cms-btn cms-btn-primary">
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save SEO & Navigation'}
        </button>
      </div>

      {err && <div className="rounded border border-[#DC263B]/50 bg-[#DC263B]/10 p-3 text-xs text-[#FFB3BB]">{err}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="cms-card p-5 space-y-4">
          <h3 className="font-display text-base uppercase border-b border-white/10 pb-2 flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#DC263B]" /> SEO &amp; OpenGraph Metadata
          </h3>
          <div>
            <label className="block text-xs text-[#CBD2DC] mb-1">Page Title (&lt;title&gt;)</label>
            <input
              className="cms-input"
              value={seoForm.siteTitle}
              onChange={(e) => setSeoForm({ ...seoForm, siteTitle: e.target.value })}
            />
          </div>
          <div>
            <div className="flex justify-between text-xs text-[#CBD2DC] mb-1">
              <span>Meta Description</span>
              <span className="tabular-nums text-[#9AA2AE]">{seoForm.metaDescription.length} chars</span>
            </div>
            <textarea
              className="cms-textarea min-h-[75px]"
              value={seoForm.metaDescription}
              onChange={(e) => setSeoForm({ ...seoForm, metaDescription: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">OG Title</label>
              <input
                className="cms-input"
                value={seoForm.ogTitle}
                onChange={(e) => setSeoForm({ ...seoForm, ogTitle: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Canonical URL (optional)</label>
              <input
                className="cms-input"
                value={seoForm.canonicalUrl}
                onChange={(e) => setSeoForm({ ...seoForm, canonicalUrl: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-[#CBD2DC] mb-1">OG Description</label>
            <textarea
              className="cms-textarea min-h-[65px]"
              value={seoForm.ogDescription}
              onChange={(e) => setSeoForm({ ...seoForm, ogDescription: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs text-[#CBD2DC] mb-1">Social Share Image (og:image)</label>
            <div className="flex gap-2">
              <input
                className="cms-input text-xs"
                value={seoForm.ogImage}
                onChange={(e) => setSeoForm({ ...seoForm, ogImage: e.target.value })}
              />
              <button
                type="button"
                onClick={() => onPickMedia('profile', (url) => setSeoForm({ ...seoForm, ogImage: url }))}
                className="cms-btn cms-btn-secondary shrink-0"
              >
                <ImageIcon className="w-4 h-4" /> Browse
              </button>
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={seoForm.robotsIndex}
              onChange={(e) => setSeoForm({ ...seoForm, robotsIndex: e.target.checked })}
              className="accent-[#DC263B]"
            />
            Allow search engine indexing (index, follow)
          </label>
        </div>

        <div className="cms-card p-5 space-y-4">
          <h3 className="font-display text-base uppercase border-b border-white/10 pb-2">Header Navigation &amp; Footer</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Header CTA Label</label>
              <input
                className="cms-input"
                value={navForm.ctaLabel}
                onChange={(e) => setNavForm({ ...navForm, ctaLabel: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs text-[#CBD2DC] mb-1">Header CTA Link</label>
              <input
                className="cms-input"
                value={navForm.ctaHref}
                onChange={(e) => setNavForm({ ...navForm, ctaHref: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-[#CBD2DC] mb-1">Footer Brand Tagline</label>
            <input
              className="cms-input"
              value={navForm.footerTagline}
              onChange={(e) => setNavForm({ ...navForm, footerTagline: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#CBD2DC]">Navigation Menu Links</p>
            {navForm.items.map((item, idx) => (
              <div key={item.id} className="cms-subcard p-2.5 flex items-center gap-2">
                <input
                  className="cms-input text-xs w-28"
                  value={item.label}
                  onChange={(e) => {
                    const copy = [...navForm.items];
                    copy[idx] = { ...item, label: e.target.value };
                    setNavForm({ ...navForm, items: copy });
                  }}
                />
                <input
                  className="cms-input text-xs flex-1 font-mono-code"
                  value={item.href}
                  onChange={(e) => {
                    const copy = [...navForm.items];
                    copy[idx] = { ...item, href: e.target.value };
                    setNavForm({ ...navForm, items: copy });
                  }}
                />
                <label className="flex items-center gap-1 text-[11px] cursor-pointer px-1">
                  <input
                    type="checkbox"
                    checked={item.visible}
                    onChange={(e) => {
                      const copy = [...navForm.items];
                      copy[idx] = { ...item, visible: e.target.checked };
                      setNavForm({ ...navForm, items: copy });
                    }}
                    className="accent-[#DC263B]"
                  />
                  Show
                </label>
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveNav(idx, -1)}
                  className="cms-btn cms-btn-secondary p-1.5"
                >
                  <ArrowUp className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  disabled={idx === navForm.items.length - 1}
                  onClick={() => moveNav(idx, 1)}
                  className="cms-btn cms-btn-secondary p-1.5"
                >
                  <ArrowDown className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </form>
  );
};
