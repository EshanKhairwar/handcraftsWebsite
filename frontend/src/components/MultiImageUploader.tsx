import React, { useState } from "react";
import { Upload, X, Star, Loader2 } from "lucide-react";

interface MultiImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
  maxImages?: number;
}

const MultiImageUploader: React.FC<MultiImageUploaderProps> = ({
  images,
  onChange,
  maxImages = 5,
}) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const remainingSlots = maxImages - images.length;
    if (remainingSlots <= 0) {
      setError(`Maximum ${maxImages} photos allowed per product.`);
      return;
    }

    const filesToUpload = files.slice(0, remainingSlots);
    setUploading(true);
    setError(null);

    try {
      const uploadedUrls = await Promise.all(
        filesToUpload.map(async (file) => {
          const formData = new FormData();
          formData.append("file", file);
          formData.append("upload_preset", uploadPreset);

          const res = await fetch(
            `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
            { method: "POST", body: formData }
          );
          if (!res.ok) throw new Error("Upload failed");
          const data = await res.json();
          return data.secure_url as string;
        })
      );

      onChange([...images, ...uploadedUrls]);
    } catch {
      setError("Failed to upload one or more images. Please try again.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const removeImage = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
  };

  const setAsCover = (index: number) => {
    if (index === 0) return;
    const updated = [...images];
    const [selected] = updated.splice(index, 1);
    updated.unshift(selected);
    onChange(updated);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-charcoal">
          Product Photos ({images.length}/{maxImages})
        </label>
        <span className="text-xs text-charcoal/55">
          First photo is the main cover
        </span>
      </div>

      {/* Preview Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
        {images.map((url, idx) => (
          <div
            key={`${url}-${idx}`}
            className={`relative group aspect-square rounded-xl overflow-hidden border-2 ${
              idx === 0 ? "border-terracotta" : "border-sand"
            } bg-cream`}
          >
            <img
              src={url}
              alt={`Product ${idx + 1}`}
              className="w-full h-full object-cover"
            />

            {/* Cover Badge */}
            {idx === 0 && (
              <span className="absolute bottom-1 left-1 bg-terracotta text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-md">
                Cover
              </span>
            )}

            {/* Hover Actions */}
            <div className="absolute inset-0 bg-charcoal/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-start justify-between p-1.5">
              {idx !== 0 ? (
                <button
                  type="button"
                  onClick={() => setAsCover(idx)}
                  title="Set as Cover Photo"
                  className="p-1 rounded-full bg-white/90 text-charcoal hover:text-terracotta"
                >
                  <Star className="w-3.5 h-3.5" />
                </button>
              ) : (
                <span />
              )}

              <button
                type="button"
                onClick={() => removeImage(idx)}
                title="Remove Photo"
                className="p-1 rounded-full bg-white/90 text-red-600 hover:bg-red-50"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}

        {/* Upload Button Tile */}
        {images.length < maxImages && (
          <label className="aspect-square rounded-xl border-2 border-dashed border-sand hover:border-terracotta bg-cream/50 flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors text-charcoal/60 hover:text-terracotta">
            {uploading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <Upload className="w-5 h-5" />
                <span className="text-[11px] font-medium">Add Photos</span>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={uploading}
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        )}
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
};

export default MultiImageUploader;