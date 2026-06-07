import React, { useState } from "react";
import { UploadCloud, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function ImageUpload({
  onUpload,
  onRemove,
  images = [],
  isLoading = false,
}: {
  onUpload: (file: File) => Promise<void>;
  onRemove: (index: number) => void;
  images?: string[];
  isLoading?: boolean;
}) {
  const [uploading, setUploading] = useState(false);

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      await handleFile(files[0]);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (files && files.length > 0) {
      await handleFile(files[0]);
    }
  };

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file");
      return;
    }

    try {
      setUploading(true);
      await onUpload(file);
    } catch (error) {
      console.error("Upload error:", error);
      alert("Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        className={cn(
          "border-2 border-dashed border-input hover:border-foreground rounded-md min-h-[160px] flex flex-col items-center justify-center cursor-pointer bg-muted/40 transition-colors p-4 text-center",
          uploading || isLoading ? "opacity-50 cursor-not-allowed" : ""
        )}
      >
        <input
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          disabled={uploading || isLoading}
          className="hidden"
          id="image-upload-input"
        />
        <label htmlFor="image-upload-input" className="w-full h-full flex flex-col items-center justify-center cursor-pointer">
          {uploading || isLoading ? (
            <Loader2 className="text-muted-foreground mb-2 animate-spin" size={32} />
          ) : (
            <UploadCloud className="text-muted-foreground mb-2" size={32} />
          )}
          <span className="text-sm text-muted-foreground">
            {uploading || isLoading ? "Uploading..." : "Drop image or click to upload"}
          </span>
        </label>
      </div>

      {images.length > 0 && (
        <div className="mt-4 grid gap-4 grid-cols-2 sm:grid-cols-3 md:grid-cols-4">
          {images.map((img, i) => (
            <div key={i} className="relative group border border-input rounded-md p-2 bg-background flex items-center justify-center">
              <img src={img} alt="Uploaded" className="w-[96px] h-[96px] object-cover" />
              <button
                type="button"
                onClick={() => onRemove(i)}
                disabled={uploading || isLoading}
                className="absolute top-1 right-1 bg-background border border-input rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-muted disabled:opacity-50"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
