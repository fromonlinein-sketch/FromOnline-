import React, { useState } from 'react';
import { UploadCloud, X, Star, GripVertical, ArrowLeft, ArrowRight } from 'lucide-react';
import { uploadsApi } from '@/api/uploads.api';
import { useUIStore } from '@/store/ui.store';

const compressImage = (file, maxWidth = 1400, quality = 0.82) =>
  new Promise((resolve) => {
    if (!file.type.startsWith('image/') || file.type === 'image/svg+xml' || file.size < 350 * 1024) {
      return resolve(file);
    }
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        (blob) => {
          if (!blob) return resolve(file);
          resolve(new File([blob], file.name.replace(/\.[^/.]+$/, '.jpg'), { type: 'image/jpeg' }));
        },
        'image/jpeg',
        quality
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });

export const ImageUploader = ({
  images = [],
  onChange,
  multiple = true,
  folder = 'form_ecommerce/products',
  label = 'Images',
  namingContext = null,
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [dragIndex, setDragIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const { addToast } = useUIStore();

  const handleFileChange = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    try {
      setIsUploading(true);

      if (multiple) {
        // Compress & upload one-by-one via /uploads/single so Vercel 4.5MB limit is never exceeded
        const uploaded = [];
        for (let i = 0; i < files.length; i++) {
          const angles = ['front-view', 'back-view', 'side-view', 'detail-view'];
          const angle = angles[(images.length + i) % angles.length];
          const hint = namingContext?.name
            ? [namingContext.name, namingContext.color, angle].filter(Boolean).join('-')
            : '';
          const compressed = await compressImage(files[i]);
          const formData = new FormData();
          formData.append('folder', folder);
          if (hint) formData.append('publicIdHint', hint);
          formData.append('image', compressed);
          const res = await uploadsApi.uploadSingle(formData);
          if (res?.data) {
            uploaded.push({
              url: res.data.url,
              publicId: res.data.publicId,
              isPrimary: images.length === 0 && uploaded.length === 0,
            });
          }
        }
        if (uploaded.length > 0) {
          onChange([...images, ...uploaded]);
          addToast({ type: 'success', message: `${uploaded.length} image(s) uploaded` });
        }
      } else {
        const hint = namingContext?.name
          ? [namingContext.name, namingContext.color].filter(Boolean).join('-')
          : '';
        const compressed = await compressImage(files[0]);
        const formData = new FormData();
        formData.append('folder', folder);
        if (hint) formData.append('publicIdHint', hint);
        formData.append('image', compressed);
        const res = await uploadsApi.uploadSingle(formData);
        if (res?.data) {
          onChange({ url: res.data.url, publicId: res.data.publicId });
          addToast({ type: 'success', message: 'Image uploaded' });
        }
      }
    } catch (err) {
      addToast({ type: 'error', message: err.message || 'Image upload failed' });
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleRemove = (index) => {
    const updated = images.filter((_, i) => i !== index);
    if (images[index]?.isPrimary && updated.length > 0) {
      updated[0].isPrimary = true;
    }
    onChange(updated);
  };

  const handleSetPrimary = (index) => {
    const updated = images.map((img, i) => ({
      ...img,
      isPrimary: i === index,
    }));
    onChange(updated);
  };

  const reorderImages = (fromIdx, toIdx) => {
    if (fromIdx === null || toIdx === null || fromIdx === toIdx) return;
    if (toIdx < 0 || toIdx >= images.length) return;
    const copy = [...images];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    // Keep 1st image as Cover (isPrimary: true) automatically when reordered
    const normalized = copy.map((img, i) => ({
      ...img,
      isPrimary: i === 0,
    }));
    onChange(normalized);
  };

  return (
    <div className="space-y-3">
      {label && (
        <div className="flex items-center justify-between">
          <label className="block text-xs font-mono uppercase tracking-wider text-gray-300 font-semibold">
            {label}
          </label>
          {multiple && Array.isArray(images) && images.length > 1 && (
            <span className="text-[10px] font-mono text-gray-400">
              Drag &amp; drop to reorder (#1 = Cover, #2 = Hover)
            </span>
          )}
        </div>
      )}

      {/* Grid of uploaded images (Drag & Drop Reorderable) */}
      {multiple && Array.isArray(images) && images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
          {images.map((img, idx) => (
            <div
              key={`${img.publicId || img.url}-${idx}`}
              draggable
              onDragStart={() => setDragIndex(idx)}
              onDragOver={(e) => {
                e.preventDefault();
                if (dragOverIndex !== idx) setDragOverIndex(idx);
              }}
              onDragLeave={() => setDragOverIndex(null)}
              onDrop={(e) => {
                e.preventDefault();
                reorderImages(dragIndex, idx);
                setDragIndex(null);
                setDragOverIndex(null);
              }}
              onDragEnd={() => {
                setDragIndex(null);
                setDragOverIndex(null);
              }}
              className={`relative aspect-[3/4] rounded-lg overflow-hidden border bg-[#101217] group cursor-grab active:cursor-grabbing transition-all ${
                dragOverIndex === idx
                  ? 'border-white ring-2 ring-white scale-[1.02]'
                  : img.isPrimary || idx === 0
                  ? 'border-form-copper ring-2 ring-form-copper'
                  : 'border-[#2d3243]'
              } ${dragIndex === idx ? 'opacity-50' : ''}`}
            >
              <img src={img.url} alt="Uploaded" className="w-full h-full object-cover pointer-events-none" />

              {/* Position Badge (#1, #2, etc.) */}
              <div className="absolute top-2 left-2 flex items-center gap-1 px-1.5 py-0.5 rounded bg-black/75 text-white text-[10px] font-mono font-bold">
                <GripVertical className="w-3 h-3 text-gray-400" />
                <span>#{idx + 1}</span>
              </div>

              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleSetPrimary(idx)}
                    className={`p-1.5 rounded-full ${
                      img.isPrimary ? 'bg-form-copper text-white' : 'bg-white/20 text-white hover:bg-white/40'
                    }`}
                    title={img.isPrimary ? 'Primary' : 'Set as cover'}
                  >
                    <Star className="w-3.5 h-3.5 fill-current" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(idx)}
                    className="p-1.5 rounded-full bg-rose-600 text-white hover:bg-rose-700"
                    title="Delete"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Quick Left/Right Move Buttons (useful on mobile/touch) */}
                {images.length > 1 && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => reorderImages(idx, idx - 1)}
                      className="p-1 rounded bg-white/20 text-white hover:bg-white/40 disabled:opacity-30"
                      title="Move earlier"
                    >
                      <ArrowLeft className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === images.length - 1}
                      onClick={() => reorderImages(idx, idx + 1)}
                      className="p-1 rounded bg-white/20 text-white hover:bg-white/40 disabled:opacity-30"
                      title="Move later"
                    >
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>

              {(img.isPrimary || idx === 0) && (
                <span className="absolute bottom-2 left-2 text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-form-copper text-white font-bold">
                  Cover
                </span>
              )}
              <input
                type="text"
                value={img.altText || ''}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => {
                  const next = images.map((item, i) =>
                    i === idx ? { ...item, altText: e.target.value } : item
                  );
                  onChange(next);
                }}
                placeholder="Image alt text (SEO)"
                className="absolute inset-x-0 bottom-0 w-full px-2 py-1 bg-black/80 text-white text-[10px] font-mono border-t border-white/15 focus:outline-none"
              />
            </div>
          ))}
        </div>
      )}

      {/* Single image preview */}
      {!multiple && images?.url && (
        <div className="space-y-2 mb-3 max-w-xs">
          <div className="relative aspect-video rounded-lg overflow-hidden border border-[#2d3243] group">
            <img src={images.url} alt={images.altText || 'Uploaded'} className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => onChange({ url: '', publicId: '', altText: '' })}
              className="absolute top-2 right-2 p-1.5 rounded-full bg-rose-600 text-white hover:bg-rose-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <input
            type="text"
            value={images.altText || ''}
            onChange={(e) => onChange({ ...images, altText: e.target.value })}
            placeholder="Image alt text (SEO)"
            className="w-full px-2.5 py-1.5 bg-[#101217] border border-[#2d3243] rounded text-[11px] font-mono text-white focus:outline-none focus:border-form-copper"
          />
        </div>
      )}

      {/* Upload button area */}
      <label className="border-2 border-dashed border-[#2d3243] hover:border-form-copper rounded-xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors bg-[#101217]">
        <UploadCloud className="w-8 h-8 text-gray-400" />
        <span className="text-xs font-mono uppercase tracking-wider text-gray-300 font-semibold">
          {isUploading ? 'Uploading to Storage...' : 'Click to Upload Images'}
        </span>
        <span className="text-[11px] text-gray-500 font-sans">
          PNG, JPG, WEBP up to 10MB
        </span>
        <input
          type="file"
          accept="image/*"
          multiple={multiple}
          disabled={isUploading}
          onChange={handleFileChange}
          className="hidden"
        />
      </label>
    </div>
  );
};
