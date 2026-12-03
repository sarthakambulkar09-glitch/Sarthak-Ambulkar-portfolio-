import React, { useEffect, useRef, useState } from 'react';
import { Check, Crop, Move, RotateCcw, Upload, X, ZoomIn } from 'lucide-react';
import { ApiError, uploadMediaFile } from '../api';
import type { MediaFileItem } from '../types';

export interface ImageEditorModalProps {
  open: boolean;
  imageUrl: string;
  altText?: string;
  defaultFolder?: string;
  defaultAspect?: 'free' | '1:1' | '4:3' | '16:10' | '16:9' | '3:4';
  title?: string;
  onClose: () => void;
  onSaved: (newUrl: string, uploadedItem?: MediaFileItem) => void;
  onMediaUploaded?: () => Promise<void>;
}

const ASPECT_MAP: Record<string, number | null> = {
  free: null,
  '1:1': 1,
  '4:3': 4 / 3,
  '16:10': 16 / 10,
  '16:9': 16 / 9,
  '3:4': 3 / 4
};

export const ImageEditorModal: React.FC<ImageEditorModalProps> = ({
  open,
  imageUrl,
  altText = 'Portfolio image',
  defaultFolder = 'general',
  defaultAspect = 'free',
  title = 'Non-Destructive Image Crop & Reposition',
  onClose,
  onSaved,
  onMediaUploaded
}) => {
  const [sourceUrl, setSourceUrl] = useState(imageUrl);
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [aspect, setAspect] = useState<'free' | '1:1' | '4:3' | '16:10' | '16:9' | '3:4'>(defaultAspect);
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0); // -50 to 50 %
  const [panY, setPanY] = useState(0); // -50 to 50 %
  const [freeRatio, setFreeRatio] = useState(1.43);
  const [previewDataUrl, setPreviewDataUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingSource, setUploadingSource] = useState(false);
  const [err, setErr] = useState('');

  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origPanX: number; origPanY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origPanX: 0,
    origPanY: 0
  });
  const imgElRef = useRef<HTMLImageElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setSourceUrl(imageUrl);
    setAspect(defaultAspect);
    setZoom(1);
    setPanX(0);
    setPanY(0);
    setErr('');
    setPreviewDataUrl('');
  }, [open, imageUrl, defaultAspect]);

  // Render live cropped preview whenever parameters change
  useEffect(() => {
    if (!open || !sourceUrl) return;
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      imgElRef.current = img;
      const nw = img.naturalWidth || 800;
      const nh = img.naturalHeight || 600;
      setNaturalSize({ w: nw, h: nh });

      const ratio = ASPECT_MAP[aspect] ?? freeRatio ?? nw / nh;
      const outW = 640;
      const outH = Math.max(120, Math.round(outW / ratio));
      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const srcRatio = nw / nh;
      let cropW: number;
      let cropH: number;
      if (srcRatio > ratio) {
        cropH = nh / zoom;
        cropW = cropH * ratio;
      } else {
        cropW = nw / zoom;
        cropH = cropW / ratio;
      }
      cropW = Math.min(nw, cropW);
      cropH = Math.min(nh, cropH);

      const maxOffsetX = Math.max(0, (nw - cropW) / 2);
      const maxOffsetY = Math.max(0, (nh - cropH) / 2);
      const sx = Math.max(0, Math.min(nw - cropW, (nw - cropW) / 2 - (panX / 50) * maxOffsetX));
      const sy = Math.max(0, Math.min(nh - cropH, (nh - cropH) / 2 - (panY / 50) * maxOffsetY));

      ctx.fillStyle = '#08090C';
      ctx.fillRect(0, 0, outW, outH);
      ctx.drawImage(img, sx, sy, cropW, cropH, 0, 0, outW, outH);

      try {
        setPreviewDataUrl(canvas.toDataURL('image/jpeg', 0.9));
      } catch {
        setPreviewDataUrl('');
      }
    };
    img.onerror = () => {
      if (!cancelled) setErr('Unable to load image into crop canvas (check URL or upload directly).');
    };
    img.src = sourceUrl;
    return () => {
      cancelled = true;
    };
  }, [open, sourceUrl, aspect, freeRatio, zoom, panX, panY]);

  if (!open) return null;

  const activeRatio = ASPECT_MAP[aspect] ?? (freeRatio || (naturalSize.w && naturalSize.h ? naturalSize.w / naturalSize.h : 1.43));

  const handleUploadNewSource = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr('');
    setUploadingSource(true);
    try {
      const uploaded = await uploadMediaFile(file, defaultFolder, altText);
      if (onMediaUploaded) await onMediaUploaded();
      setSourceUrl(uploaded.url);
      setZoom(1);
      setPanX(0);
      setPanY(0);
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : 'Unable to upload new source image.');
    } finally {
      setUploadingSource(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSaveCroppedCopy = async () => {
    const img = imgElRef.current;
    if (!img) {
      setErr('Wait for image to finish loading.');
      return;
    }
    setErr('');
    setSaving(true);
    try {
      const nw = img.naturalWidth || 1200;
      const nh = img.naturalHeight || 900;
      const ratio = ASPECT_MAP[aspect] ?? (freeRatio || nw / nh);
      const srcRatio = nw / nh;

      let cropW: number;
      let cropH: number;
      if (srcRatio > ratio) {
        cropH = nh / zoom;
        cropW = cropH * ratio;
      } else {
        cropW = nw / zoom;
        cropH = cropW / ratio;
      }
      cropW = Math.min(nw, cropW);
      cropH = Math.min(nh, cropH);

      const maxOffsetX = Math.max(0, (nw - cropW) / 2);
      const maxOffsetY = Math.max(0, (nh - cropH) / 2);
      const sx = Math.max(0, Math.min(nw - cropW, (nw - cropW) / 2 - (panX / 50) * maxOffsetX));
      const sy = Math.max(0, Math.min(nh - cropH, (nh - cropH) / 2 - (panY / 50) * maxOffsetY));

      const targetW = Math.min(1600, Math.max(320, Math.round(cropW)));
      const targetH = Math.max(120, Math.round(targetW / ratio));
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable.');

      ctx.drawImage(img, sx, sy, cropW, cropH, 0, 0, targetW, targetH);

      const isPngSource = sourceUrl.toLowerCase().includes('.png') || sourceUrl.toLowerCase().includes('.svg');
      const mime = isPngSource ? 'image/png' : 'image/jpeg';
      const ext = isPngSource ? 'png' : 'jpg';

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('Image export failed.'))),
          mime,
          0.92
        );
      });

      const stem =
        (sourceUrl.split('/').pop() || 'edited-image').replace(/\.[^.]+$/, '').slice(0, 32) || 'edited';
      const file = new File([blob], `${stem}-cropped.${ext}`, { type: mime });
      // Save as NEW asset copy so original image remains untouched in Media Library
      const uploaded = await uploadMediaFile(file, defaultFolder, altText);
      if (onMediaUploaded) await onMediaUploaded();
      onSaved(uploaded.url, uploaded);
      onClose();
    } catch (e2) {
      setErr(e2 instanceof ApiError ? e2.message : e2 instanceof Error ? e2.message : 'Unable to save cropped copy.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="cms-card w-full max-w-4xl max-h-[92vh] overflow-y-auto border border-white/15 p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div>
            <h3 className="font-display text-lg uppercase tracking-wide flex items-center gap-2">
              <Crop className="w-4 h-4 text-[#DC263B]" /> {title}
            </h3>
            <p className="text-xs text-[#9AA2AE]">
              Drag inside the frame to reposition, zoom in/out, or switch aspect ratio. Saving creates a new cropped asset while keeping the original file intact.
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-[#9AA2AE] hover:text-white p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {err && (
          <div className="rounded border border-[#DC263B]/50 bg-[#DC263B]/10 p-3 text-xs text-[#FFB3BB]">{err}</div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          {/* Interactive Crop Stage */}
          <div className="lg:col-span-3 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(['free', '1:1', '4:3', '16:10', '16:9', '3:4'] as const).map((ar) => (
                  <button
                    key={ar}
                    type="button"
                    onClick={() => setAspect(ar)}
                    className={`cms-btn py-1 px-2.5 text-xs uppercase ${
                      aspect === ar ? 'cms-btn-primary' : 'cms-btn-secondary'
                    }`}
                  >
                    {ar}
                  </button>
                ))}
              </div>
              <label className="cms-btn cms-btn-secondary py-1 px-2.5 text-xs">
                <Upload className="w-3.5 h-3.5" />
                {uploadingSource ? 'Uploading...' : 'Replace Source'}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploadingSource}
                  onChange={handleUploadNewSource}
                />
              </label>
            </div>

            <div
              className="w-full min-h-[260px] rounded-lg bg-[#08090C] border border-white/10 p-4 grid place-items-center select-none"
              onPointerMove={(e) => {
                if (!dragRef.current.active) return;
                const dx = e.clientX - dragRef.current.startX;
                const dy = e.clientY - dragRef.current.startY;
                setPanX(Math.max(-50, Math.min(50, dragRef.current.origPanX + dx * 0.35)));
                setPanY(Math.max(-50, Math.min(50, dragRef.current.origPanY + dy * 0.35)));
              }}
              onPointerUp={() => {
                dragRef.current.active = false;
              }}
              onPointerLeave={() => {
                dragRef.current.active = false;
              }}
            >
              <div
                onPointerDown={(e) => {
                  dragRef.current = {
                    active: true,
                    startX: e.clientX,
                    startY: e.clientY,
                    origPanX: panX,
                    origPanY: panY
                  };
                }}
                style={{
                  aspectRatio: String(activeRatio),
                  width: activeRatio >= 1 ? '100%' : `${Math.round(activeRatio * 100)}%`,
                  maxWidth: '460px'
                }}
                className="relative overflow-hidden rounded-md border-2 border-[#DC263B] shadow-lg cursor-grab active:cursor-grabbing bg-[#121419]"
              >
                {previewDataUrl ? (
                  <img
                    src={previewDataUrl}
                    alt={altText}
                    draggable={false}
                    className="w-full h-full object-cover pointer-events-none"
                  />
                ) : (
                  <div className="w-full h-full grid place-items-center text-xs text-[#9AA2AE]">
                    Loading preview...
                  </div>
                )}
                <div className="absolute inset-0 pointer-events-none border border-white/20 grid grid-cols-3 grid-rows-3 opacity-35">
                  {Array.from({ length: 9 }).map((_, idx) => (
                    <span key={idx} className="border border-white/10" />
                  ))}
                </div>
                <span className="absolute bottom-2 left-2 bg-black/75 text-[#F5F7FA] text-[10px] font-mono-code px-2 py-0.5 rounded flex items-center gap-1 pointer-events-none">
                  <Move className="w-3 h-3 text-[#DC263B]" /> Drag to reposition
                </span>
              </div>
            </div>
          </div>

          {/* Sliders & Output Preview */}
          <div className="lg:col-span-2 space-y-4">
            <div className="cms-subcard p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide flex items-center gap-1.5">
                  <ZoomIn className="w-3.5 h-3.5 text-[#DC263B]" /> Framing Controls
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setPanX(0);
                    setPanY(0);
                    setFreeRatio(naturalSize.w && naturalSize.h ? naturalSize.w / naturalSize.h : 1.43);
                  }}
                  className="text-[11px] text-[#CBD2DC] hover:text-white flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-[#CBD2DC] mb-1">
                  <span>Zoom</span>
                  <span className="font-mono-code">{zoom.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full accent-[#DC263B]"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-[#CBD2DC] mb-1">
                  <span>Horizontal Offset</span>
                  <span className="font-mono-code">{Math.round(panX)}%</span>
                </div>
                <input
                  type="range"
                  min={-50}
                  max={50}
                  step={1}
                  value={panX}
                  onChange={(e) => setPanX(Number(e.target.value))}
                  className="w-full accent-[#DC263B]"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-[#CBD2DC] mb-1">
                  <span>Vertical Offset</span>
                  <span className="font-mono-code">{Math.round(panY)}%</span>
                </div>
                <input
                  type="range"
                  min={-50}
                  max={50}
                  step={1}
                  value={panY}
                  onChange={(e) => setPanY(Number(e.target.value))}
                  className="w-full accent-[#DC263B]"
                />
              </div>

              {aspect === 'free' && (
                <div>
                  <div className="flex justify-between text-[11px] text-[#CBD2DC] mb-1">
                    <span>Custom Width/Height Ratio</span>
                    <span className="font-mono-code">{freeRatio.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.6}
                    max={2.2}
                    step={0.05}
                    value={freeRatio}
                    onChange={(e) => setFreeRatio(Number(e.target.value))}
                    className="w-full accent-[#DC263B]"
                  />
                </div>
              )}
            </div>

            <div className="cms-subcard p-3.5 space-y-2 text-xs">
              <p className="font-semibold text-[#F5F7FA]">Source Asset Info</p>
              <p className="text-[11px] text-[#9AA2AE] font-mono-code">
                Original Dimensions: {naturalSize.w > 0 ? `${naturalSize.w} × ${naturalSize.h}px` : 'Loading...'}
              </p>
              <p className="text-[11px] text-[#9AA2AE] truncate">Folder: {defaultFolder}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-2.5 pt-2 border-t border-white/10">
          <button type="button" onClick={onClose} className="cms-btn cms-btn-secondary">
            Cancel
          </button>
          <button
            type="button"
            disabled={saving || !previewDataUrl}
            onClick={handleSaveCroppedCopy}
            className="cms-btn cms-btn-primary"
          >
            <Check className="w-4 h-4" />
            {saving ? 'Saving Cropped Copy...' : 'Save Cropped Copy'}
          </button>
        </div>
      </div>
    </div>
  );
};
