import React, { useMemo, useRef, useState } from 'react';
import {
  Award,
  Binary,
  Blocks,
  BookOpen,
  Bot,
  Box,
  Braces,
  Brain,
  Bug,
  Cloud,
  Code2,
  Coffee,
  Compass,
  Cpu,
  Database,
  Eye,
  Figma,
  FileCode2,
  Gauge,
  GitBranch,
  Globe,
  Image as ImageIcon,
  Key,
  Layers,
  Layout,
  Lock,
  Monitor,
  Network,
  Palette,
  Search,
  Server,
  Shield,
  Smartphone,
  Sparkles,
  Terminal,
  Upload,
  Wand2,
  Wrench,
  X,
  Zap
} from 'lucide-react';
import { ApiError, uploadMediaFile } from '../api';

export interface SkillIconDefinition {
  id: string;
  label: string;
  keywords: string;
}

export const SKILL_ICON_CATALOG: SkillIconDefinition[] = [
  { id: 'code', label: 'Code / Web', keywords: 'html css js javascript typescript programming' },
  { id: 'terminal', label: 'Terminal / CLI', keywords: 'bash shell linux python command' },
  { id: 'coffee', label: 'Java / Core', keywords: 'java backend oop jvm' },
  { id: 'layout', label: 'Layout / UI', keywords: 'frontend tailwind grid responsive design' },
  { id: 'palette', label: 'UI / Color', keywords: 'ux design figma css styling art' },
  { id: 'zap', label: 'Fast / JS', keywords: 'vite react speed javascript express' },
  { id: 'monitor', label: 'Desktop / App', keywords: 'web app software frontend screen' },
  { id: 'git-branch', label: 'Git / Version', keywords: 'github vcs workflow branching ci' },
  { id: 'cpu', label: 'AI / Compute', keywords: 'hardware processor ml compute deep learning' },
  { id: 'network', label: 'Networking', keywords: 'tcp ip http api dns routing sockets' },
  { id: 'brain', label: 'Machine Learning', keywords: 'ai neural ml llm nlp deep learning' },
  { id: 'wand', label: 'Prompt / Magic', keywords: 'prompt engineering generative ai automation' },
  { id: 'shield', label: 'Cybersecurity', keywords: 'security defense firewall owasp auth' },
  { id: 'lock', label: 'Encryption / Auth', keywords: 'jwt tls ssl cryptography hashing privacy' },
  { id: 'figma', label: 'Figma / Prototype', keywords: 'ui ux wireframe design prototype' },
  { id: 'globe', label: 'Web / Internet', keywords: 'browser fullstack cloud rest api' },
  { id: 'sparkles', label: 'AI / Innovation', keywords: 'vibe coding genai creative tools' },
  { id: 'database', label: 'Database / SQL', keywords: 'sqlite postgres mysql mongodb data query' },
  { id: 'cloud', label: 'Cloud / Hosting', keywords: 'aws gcp firebase docker serverless deploy' },
  { id: 'layers', label: 'Architecture', keywords: 'fullstack stack layers middleware system' },
  { id: 'server', label: 'Backend / Server', keywords: 'node express api linux microservices' },
  { id: 'smartphone', label: 'Mobile / PWA', keywords: 'android ios responsive mobile app' },
  { id: 'box', label: 'Container / Package', keywords: 'docker npm bundler module container' },
  { id: 'file-code', label: 'Source / Script', keywords: 'json markdown config script typescript' },
  { id: 'bug', label: 'Testing / Debug', keywords: 'qa debugging unit test security audit' },
  { id: 'gauge', label: 'Performance', keywords: 'optimization benchmark profiling core web vitals' },
  { id: 'key', label: 'API / Keys', keywords: 'oauth token credentials access control' },
  { id: 'bot', label: 'Agents / Automation', keywords: 'llm chatbot agent workflow automation' },
  { id: 'compass', label: 'Product / UX', keywords: 'research navigation strategy architecture' },
  { id: 'wrench', label: 'Developer Tools', keywords: 'vscode tooling build webpack vite' },
  { id: 'book-open', label: 'CS Fundamentals', keywords: 'algorithms dsa documentation study' },
  { id: 'award', label: 'Achievement', keywords: 'certification badge recognition milestone' },
  { id: 'eye', label: 'Vision / Recon', keywords: 'computer vision monitoring observability' },
  { id: 'braces', label: 'JSON / C++', keywords: 'c cpp syntax objects schema data' },
  { id: 'binary', label: 'Systems / Binary', keywords: 'low level memory bitwise cryptography' },
  { id: 'blocks', label: 'Components', keywords: 'react modular blocks design system' }
];

export const SkillIconGlyph: React.FC<{
  iconName?: string;
  iconUrl?: string;
  iconFit?: 'contain' | 'cover';
  iconPosition?: string;
  className?: string;
}> = ({ iconName = 'code', iconUrl, iconFit = 'contain', iconPosition = 'center', className = 'w-4 h-4' }) => {
  if (iconUrl && iconUrl.trim()) {
    return (
      <img
        src={iconUrl.trim()}
        alt=""
        style={{ objectFit: iconFit === 'cover' ? 'cover' : 'contain', objectPosition: iconPosition || 'center' }}
        className={`${className} rounded`}
      />
    );
  }
  switch (iconName) {
    case 'terminal':
      return <Terminal className={className} />;
    case 'coffee':
      return <Coffee className={className} />;
    case 'layout':
      return <Layout className={className} />;
    case 'palette':
      return <Palette className={className} />;
    case 'zap':
      return <Zap className={className} />;
    case 'monitor':
      return <Monitor className={className} />;
    case 'git-branch':
      return <GitBranch className={className} />;
    case 'cpu':
      return <Cpu className={className} />;
    case 'network':
      return <Network className={className} />;
    case 'brain':
      return <Brain className={className} />;
    case 'wand':
      return <Wand2 className={className} />;
    case 'shield':
      return <Shield className={className} />;
    case 'lock':
      return <Lock className={className} />;
    case 'figma':
      return <Figma className={className} />;
    case 'globe':
      return <Globe className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'database':
      return <Database className={className} />;
    case 'cloud':
      return <Cloud className={className} />;
    case 'layers':
      return <Layers className={className} />;
    case 'server':
      return <Server className={className} />;
    case 'smartphone':
      return <Smartphone className={className} />;
    case 'box':
      return <Box className={className} />;
    case 'file-code':
      return <FileCode2 className={className} />;
    case 'bug':
      return <Bug className={className} />;
    case 'gauge':
      return <Gauge className={className} />;
    case 'key':
      return <Key className={className} />;
    case 'bot':
      return <Bot className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'wrench':
      return <Wrench className={className} />;
    case 'book-open':
      return <BookOpen className={className} />;
    case 'award':
      return <Award className={className} />;
    case 'eye':
      return <Eye className={className} />;
    case 'braces':
      return <Braces className={className} />;
    case 'binary':
      return <Binary className={className} />;
    case 'blocks':
      return <Blocks className={className} />;
    default:
      return <Code2 className={className} />;
  }
};

interface SkillIconPickerProps {
  iconName: string;
  iconUrl: string;
  iconFit?: 'contain' | 'cover';
  iconPosition?: string;
  showFitControls?: boolean;
  onChange: (patch: {
    icon_name?: string;
    icon_url?: string;
    icon_fit?: 'contain' | 'cover';
    icon_position?: string;
  }) => void;
  onPickMedia: (folder: string, cb: (url: string) => void) => void;
  onMediaUploaded: () => Promise<void>;
}

export const SkillIconPicker: React.FC<SkillIconPickerProps> = ({
  iconName,
  iconUrl,
  iconFit = 'contain',
  iconPosition = 'center',
  showFitControls = true,
  onChange,
  onPickMedia,
  onMediaUploaded
}) => {
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'builtin' | 'custom'>(iconUrl ? 'custom' : 'builtin');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const filteredIcons = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return SKILL_ICON_CATALOG;
    return SKILL_ICON_CATALOG.filter(
      (item) =>
        item.id.toLowerCase().includes(q) ||
        item.label.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [search]);

  const handleDirectUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setUploading(true);
    try {
      const uploaded = await uploadMediaFile(file, 'skills', file.name.replace(/\.[^.]+$/, ''));
      await onMediaUploaded();
      onChange({ icon_url: uploaded.url });
      setTab('custom');
    } catch (err) {
      setUploadError(err instanceof ApiError ? err.message : 'Icon upload failed.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="cms-subcard p-3.5 space-y-3 border border-white/10">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-lg bg-[#08090C] border border-[#DC263B]/70 text-[#DC263B] grid place-items-center overflow-hidden">
            <SkillIconGlyph
              iconName={iconName}
              iconUrl={iconUrl}
              iconFit={iconFit}
              iconPosition={iconPosition}
              className="w-6 h-6"
            />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#F5F7FA]">
              {iconUrl ? 'Custom Uploaded Icon Active' : `Built-In Icon: ${iconName || 'code'}`}
            </p>
            <p className="text-[11px] text-[#9AA2AE]">Live preview as rendered on the portfolio card</p>
          </div>
        </div>

        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setTab('builtin')}
            className={`cms-btn py-1 px-2.5 text-xs ${tab === 'builtin' ? 'cms-btn-primary' : 'cms-btn-secondary'}`}
          >
            Option A: Icon Library
          </button>
          <button
            type="button"
            onClick={() => setTab('custom')}
            className={`cms-btn py-1 px-2.5 text-xs ${tab === 'custom' ? 'cms-btn-primary' : 'cms-btn-secondary'}`}
          >
            Option B: Custom Logo
          </button>
        </div>
      </div>

      {tab === 'builtin' ? (
        <div className="space-y-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#9AA2AE] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              className="cms-input pl-8 text-xs py-1.5"
              placeholder="Search icon (e.g. python, security, ai, database, docker, cloud)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-6 sm:grid-cols-9 gap-1.5 max-h-44 overflow-y-auto pr-1">
            {filteredIcons.map((ic) => {
              const selected = (iconName || 'code') === ic.id && !iconUrl;
              return (
                <button
                  key={ic.id}
                  type="button"
                  title={`${ic.label} (${ic.id})`}
                  onClick={() => onChange({ icon_name: ic.id, icon_url: '' })}
                  className={`h-9 rounded border flex flex-col items-center justify-center transition-colors ${
                    selected
                      ? 'bg-[#DC263B] border-[#DC263B] text-white'
                      : 'bg-[#08090C] border-white/10 text-[#CBD2DC] hover:border-[#DC263B]'
                  }`}
                >
                  <SkillIconGlyph iconName={ic.id} className="w-4 h-4" />
                </button>
              );
            })}
            {filteredIcons.length === 0 && (
              <p className="col-span-full text-xs text-[#9AA2AE] py-4 text-center">
                No icons matched &ldquo;{search}&rdquo;. Try Option B to upload a custom SVG/PNG icon.
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {uploadError && (
            <div className="rounded border border-[#DC263B]/50 bg-[#DC263B]/10 p-2 text-xs text-[#FFB3BB]">
              {uploadError}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <input
              className="cms-input text-xs flex-1 min-w-[180px]"
              placeholder="/uploads/skills/... or https://..."
              value={iconUrl}
              onChange={(e) => onChange({ icon_url: e.target.value })}
            />
            <label className="cms-btn cms-btn-primary text-xs shrink-0">
              <Upload className="w-3.5 h-3.5" />
              {uploading ? 'Uploading...' : 'Upload SVG/PNG/WebP'}
              <input
                ref={fileRef}
                type="file"
                accept=".svg,.png,.webp,.jpg,.jpeg,image/*"
                className="hidden"
                disabled={uploading}
                onChange={handleDirectUpload}
              />
            </label>
            <button
              type="button"
              onClick={() => onPickMedia('skills', (url) => onChange({ icon_url: url }))}
              className="cms-btn cms-btn-secondary text-xs shrink-0"
            >
              <ImageIcon className="w-3.5 h-3.5" /> Library
            </button>
            {iconUrl && (
              <button
                type="button"
                onClick={() => onChange({ icon_url: '' })}
                className="cms-btn cms-btn-danger px-2.5 text-xs shrink-0"
                title="Remove custom icon & fall back to built-in vector icon"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {showFitControls && iconUrl && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <div>
                <label className="block text-[11px] text-[#CBD2DC] mb-1">Icon Scaling / Fit</label>
                <select
                  className="cms-select text-xs"
                  value={iconFit}
                  onChange={(e) => onChange({ icon_fit: e.target.value === 'cover' ? 'cover' : 'contain' })}
                >
                  <option value="contain">Contain (Full logo visible)</option>
                  <option value="cover">Cover (Fill frame)</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-[#CBD2DC] mb-1">Icon Positioning</label>
                <select
                  className="cms-select text-xs"
                  value={iconPosition}
                  onChange={(e) => onChange({ icon_position: e.target.value })}
                >
                  <option value="center">Center</option>
                  <option value="top">Top</option>
                  <option value="bottom">Bottom</option>
                  <option value="left">Left</option>
                  <option value="right">Right</option>
                </select>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
