import React, { useMemo, useRef, useState } from 'react';
import { Check, FileText, FolderOpen, Search, Upload, X } from 'lucide-react';
import { ApiError, formatBytes, uploadMediaFile } from '../api';
import type { MediaFileItem } from '../types';

interface MediaPickerModalProps {
  open: boolean;
  mediaFiles: MediaFileItem[];
  defaultFolder?: string;
  accept?: string;
  onClose: () => void;
  onSelect: (url: string, item?: MediaFileItem) => void;
  onUploaded: () => Promise<void>;
}

const FOLDER_LABELS: Record<string, string> = {
  all: 'All Folders',
  profile: 'Profile Images',
  projects: 'Project Images',
  screenshots: 'Project Screenshots',
  skills: 'Skill Icons',
  certifications: 'Certificates',
  journey: 'Journey Images',
  achievements: 'Achievement Images',
  fonts: 'Custom Fonts',
  general: 'Other Media'
};

export const MediaPickerModal: React.FC<MediaPickerModalProps> = ({
  open,
  mediaFiles,
  defaultFolder = 'general',
  accept = 'image/*,.pdf,.woff2,.woff,.ttf,.otf',
  onClose,
  onSelect,
  onUploaded
}) => {
  const [search, setSearch] = useState('');
  const [folderFilter, setFolderFilter] = useState('all');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const folders = useMemo(() => {
    const set = new Set([
      'all',
      'profile',
      'projects',
      'screenshots',
      'skills',
      'certifications',
      'journey',
      'achievements',
      'fonts',
      'general'
    ]);
    mediaFiles.forEach((m) => set.add(m.folder || 'general'));
    return [...set];
  }, [mediaFiles]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mediaFiles.filter((m) => {
      if (folderFilter !== 'all' && m.folder !== folderFilter) return false;
      if (!q) return true;
      return (
        m.original_name.toLowerCase().includes(q) ||
        m.alt_text.toLowerCase().includes(q) ||
        m.url.toLowerCase().includes(q)
      );
    });
  }, [mediaFiles, folderFilter, search]);

  if (!open) return null;

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setUploading(true);
    try {
      const uploaded = await uploadMediaFile(file, defaultFolder);
      await onUploaded();
      onSelect(uploaded.url, uploaded);
      onClose();
    } catch (err) {
      setUploadError(err instanceof ApiError ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Choose or upload media"
    >
      <div className="cms-card w-full max-w-4xl max-h-[86vh] flex flex-col border border-white/15 shadow-2xl">
        <header className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div>
            <h3 className="font-display text-lg uppercase tracking-wide">Media Library Picker</h3>
            <p className="text-xs text-[#9AA2AE]">
              Select an existing portfolio asset or upload directly into <span className="text-[#F5F7FA]">{FOLDER_LABELS[defaultFolder] || defaultFolder}</span>.
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 text-[#9AA2AE] hover:text-white rounded">
            <X className="w-5 h-5" />
          </button>
        </header>

        <div className="px-5 py-3.5 border-b border-white/10 flex flex-wrap items-center gap-3 bg-[#121419]">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-[#9AA2AE] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              className="cms-input pl-9"
              placeholder="Search filename or alt text..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="cms-select w-auto min-w-[170px]"
            value={folderFilter}
            onChange={(e) => setFolderFilter(e.target.value)}
          >
            {folders.map((f) => (
              <option key={f} value={f}>
                {FOLDER_LABELS[f] || f}
              </option>
            ))}
          </select>

          <label className="cms-btn cms-btn-primary">
            <Upload className="w-4 h-4" />
            {uploading ? 'Uploading...' : 'Upload New'}
            <input
              ref={fileRef}
              type="file"
              accept={accept}
              onChange={handleUpload}
              className="hidden"
              disabled={uploading}
            />
          </label>
        </div>

        {uploadError && (
          <div className="mx-5 mt-3 rounded border border-[#DC263B]/50 bg-[#DC263B]/10 px-3 py-2 text-xs text-[#FFB3BB]">
            {uploadError}
          </div>
        )}

        <div className="p-5 overflow-y-auto flex-1">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-sm text-[#9AA2AE]">
              <FolderOpen className="w-8 h-8 mx-auto mb-2 opacity-60" />
              No matching assets found. Upload a new asset above.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
              {filtered.map((item) => {
                const isImg = item.mime_type.startsWith('image/');
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelect(item.url, item);
                      onClose();
                    }}
                    className="cms-subcard p-2.5 text-left hover:border-[#DC263B] transition-colors group"
                  >
                    <div className="aspect-[4/3] rounded bg-[#08090C] overflow-hidden mb-2 grid place-items-center border border-white/5">
                      {isImg ? (
                        <img
                          src={item.url}
                          alt={item.alt_text || item.original_name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      ) : (
                        <div className="text-center p-2">
                          <FileText className="w-7 h-7 mx-auto text-[#9AA2AE] mb-1" />
                          <span className="text-[10px] font-mono-code uppercase text-[#9AA2AE]">
                            {item.mime_type.split('/').pop()}
                          </span>
                        </div>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-[#F5F7FA] truncate">{item.original_name}</p>
                    <div className="flex items-center justify-between text-[11px] text-[#9AA2AE] mt-1">
                      <span>{item.width && item.height ? `${item.width}×${item.height}` : item.folder}</span>
                      <span className="tabular-nums">{formatBytes(item.size_bytes)}</span>
                    </div>
                    <div className="mt-1.5 hidden group-hover:flex items-center gap-1 text-[11px] text-[#DC263B] font-semibold">
                      <Check className="w-3.5 h-3.5" /> Select Asset
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
