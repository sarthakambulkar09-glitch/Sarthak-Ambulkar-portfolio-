import React, { useEffect, useState } from 'react';
import { Monitor, RefreshCw, Save, Smartphone, Tablet, UploadCloud, X } from 'lucide-react';

interface LivePreviewModalProps {
  open: boolean;
  initialHash?: string;
  onSaveDraft?: () => Promise<void>;
  onPublish?: () => Promise<void>;
  onDiscard?: () => void;
  onClose: () => void;
}

const SECTION_JUMPS = [
  { label: 'Home Hero', hash: '#home' },
  { label: 'About Me', hash: '#about' },
  { label: 'Projects', hash: '#projects' },
  { label: 'Skills', hash: '#skills' },
  { label: 'Journey (3D)', hash: '#journey' },
  { label: 'Experience & Credentials', hash: '#credentials' },
  { label: 'Experience', hash: '#experience' },
  { label: 'Achievements', hash: '#achievements' },
  { label: 'Certifications', hash: '#certifications' },
  { label: 'Contact', hash: '#contact' }
];

export const LivePreviewModal: React.FC<LivePreviewModalProps> = ({
  open,
  initialHash = '#home',
  onSaveDraft,
  onPublish,
  onDiscard,
  onClose
}) => {
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [sectionHash, setSectionHash] = useState(initialHash);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setSectionHash(initialHash || '#home');
  }, [initialHash, open]);

  if (!open) return null;

  const iframeSrc = `/?cmsPreview=1&_r=${reloadNonce}${sectionHash}`;
  const frameWidth = viewport === 'desktop' ? '100%' : viewport === 'tablet' ? '768px' : '390px';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex flex-col p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Live Website Preview"
    >
      <div className="cms-card flex-1 flex flex-col border border-white/15 overflow-hidden">
        <header className="px-4 py-3 border-b border-white/10 bg-[#121419] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display text-sm uppercase tracking-wider text-[#F5F7FA]">
              Live Draft Preview
            </span>
            <div className="flex items-center gap-1 bg-[#08090C] p-1 rounded border border-white/10">
              <button
                type="button"
                onClick={() => setViewport('desktop')}
                className={`cms-btn py-1 px-2 text-xs ${viewport === 'desktop' ? 'cms-btn-primary' : 'cms-btn-secondary'}`}
                title="Desktop viewport"
              >
                <Monitor className="w-3.5 h-3.5" /> Desktop
              </button>
              <button
                type="button"
                onClick={() => setViewport('tablet')}
                className={`cms-btn py-1 px-2 text-xs ${viewport === 'tablet' ? 'cms-btn-primary' : 'cms-btn-secondary'}`}
                title="Tablet viewport"
              >
                <Tablet className="w-3.5 h-3.5" /> Tablet
              </button>
              <button
                type="button"
                onClick={() => setViewport('mobile')}
                className={`cms-btn py-1 px-2 text-xs ${viewport === 'mobile' ? 'cms-btn-primary' : 'cms-btn-secondary'}`}
                title="Mobile viewport"
              >
                <Smartphone className="w-3.5 h-3.5" /> Mobile
              </button>
            </div>

            <select
              className="cms-select w-auto text-xs py-1"
              value={sectionHash}
              onChange={(e) => {
                setSectionHash(e.target.value);
                setReloadNonce((n) => n + 1);
              }}
            >
              {SECTION_JUMPS.map((s) => (
                <option key={s.hash} value={s.hash}>
                  Jump to: {s.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setReloadNonce((n) => n + 1)}
              className="cms-btn cms-btn-secondary py-1 px-2.5 text-xs"
              title="Refresh preview"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onDiscard && (
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  onDiscard();
                  onClose();
                }}
                className="cms-btn cms-btn-secondary text-xs"
              >
                Discard Unsaved
              </button>
            )}
            {onSaveDraft && (
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    await onSaveDraft();
                    setReloadNonce((n) => n + 1);
                  } finally {
                    setBusy(false);
                  }
                }}
                className="cms-btn cms-btn-secondary text-xs"
              >
                <Save className="w-3.5 h-3.5" /> Save Draft
              </button>
            )}
            {onPublish && (
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    await onPublish();
                    setReloadNonce((n) => n + 1);
                  } finally {
                    setBusy(false);
                  }
                }}
                className="cms-btn cms-btn-primary text-xs"
              >
                <UploadCloud className="w-3.5 h-3.5" /> Publish Changes
              </button>
            )}
            <button type="button" onClick={onClose} className="cms-btn cms-btn-secondary p-1.5" aria-label="Close preview">
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        <div className="flex-1 bg-[#08090C] overflow-auto flex justify-center p-3">
          <div
            style={{ width: frameWidth, maxWidth: '100%' }}
            className="h-full min-h-[520px] rounded-lg overflow-hidden border border-white/15 shadow-2xl transition-all duration-200 bg-white"
          >
            <iframe
              key={`${reloadNonce}-${sectionHash}`}
              src={iframeSrc}
              title="Portfolio Draft Preview"
              className="w-full h-full border-0"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
