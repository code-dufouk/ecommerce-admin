import { useRef, useState } from "react";
import { UploadCloud, X, Loader2, Pencil } from "lucide-react";
import { toast } from "sonner";
import type { ImageResponse } from "@/lib/api";
import { coverImageUrl } from "@/lib/utils";
import { CmsConfirmDialog } from "@/components/shared";

export function MediaGallery({
  images,
  onUpload,
  onDelete,
  onReorder,
  onUpdateAltText,
  isUploading = false,
}: {
  images: ImageResponse[];
  onUpload: (files: File[]) => Promise<void>;
  onDelete: (imageId: string) => Promise<void>;
  onReorder: (orderedImageIds: string[]) => Promise<void>;
  onUpdateAltText: (imageId: string, altText: string) => Promise<void>;
  isUploading?: boolean;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [editingAltId, setEditingAltId] = useState<string | null>(null);
  const [altDraft, setAltDraft] = useState("");

  const busy = uploading || isUploading;

  const handleFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
    if (files.length === 0) return;
    try {
      setUploading(true);
      await onUpload(files);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files.length > 0) handleFiles(e.dataTransfer.files);
  };

  const handleThumbDragStart = (id: string) => (e: React.DragEvent) => {
    e.dataTransfer.effectAllowed = "move";
    setDragId(id);
  };

  const handleThumbDragOver = (id: string) => (e: React.DragEvent) => {
    e.preventDefault();
    if (id !== dragOverId) setDragOverId(id);
  };

  const handleThumbDrop = (targetId: string) => async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const sourceId = dragId;
    setDragId(null);
    setDragOverId(null);
    if (!sourceId || sourceId === targetId) return;

    const ids = images.map((img) => img.id);
    const from = ids.indexOf(sourceId);
    const to = ids.indexOf(targetId);
    if (from === -1 || to === -1) return;
    ids.splice(to, 0, ids.splice(from, 1)[0]);
    try {
      await onReorder(ids);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to reorder images");
    }
  };

  const startEditAlt = (img: ImageResponse) => {
    setEditingAltId(img.id);
    setAltDraft(img.altText ?? "");
  };

  const commitAlt = async (imageId: string) => {
    setEditingAltId(null);
    try {
      await onUpdateAltText(imageId, altDraft);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update alt text");
    }
  };

  return (
    <div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          if (e.currentTarget.files) handleFiles(e.currentTarget.files);
          e.currentTarget.value = "";
        }}
      />

      <div
        className="img-zone"
        role="button"
        tabIndex={0}
        aria-label="Upload product images"
        onClick={() => fileInputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
      >
        {busy ? (
          <Loader2 size={26} color="var(--text-muted)" className="animate-spin" />
        ) : (
          <UploadCloud size={26} color="var(--text-muted)" />
        )}
        <div className="img-zone-text">
          {busy ? "Uploading…" : (
            <>Drop images here · or <span style={{ color: "var(--orange)", fontWeight: 600 }}>click to browse</span></>
          )}
        </div>
        <div className="img-zone-subtext">
          PNG, JPG, WebP · max 10 MB per file
        </div>
      </div>
      <div className="media-gallery-helper">Drag thumbnails to reorder your images.</div>

      {images.length > 0 && (
        <div className="media-gallery-thumbs">
          {images.map((img, i) => {
            const thumbUrl = coverImageUrl([img], 200);
            return (
              <div
                key={img.id}
                className={`media-thumb${dragId === img.id ? " dragging" : ""}${dragOverId === img.id && dragId && dragId !== img.id ? " dragover" : ""}`}
                draggable
                onDragStart={handleThumbDragStart(img.id)}
                onDragOver={handleThumbDragOver(img.id)}
                onDragLeave={() => setDragOverId((cur) => (cur === img.id ? null : cur))}
                onDrop={handleThumbDrop(img.id)}
                onDragEnd={() => { setDragId(null); setDragOverId(null); }}
              >
                {thumbUrl && (
                  <img
                    src={thumbUrl}
                    alt={img.altText ?? `Product image ${i + 1}`}
                    className="media-thumb-img"
                  />
                )}
                {i === 0 && <span className="media-thumb-cover-badge">Cover</span>}
                <div className="media-thumb-controls">
                  <button
                    type="button"
                    className="media-thumb-btn"
                    title="Edit alt text"
                    onClick={(e) => { e.stopPropagation(); startEditAlt(img); }}
                  >
                    <Pencil size={11} />
                  </button>
                  <button
                    type="button"
                    className="media-thumb-btn"
                    title="Delete image"
                    onClick={(e) => { e.stopPropagation(); setPendingDeleteId(img.id); }}
                  >
                    <X size={12} />
                  </button>
                </div>
                {editingAltId === img.id ? (
                  <div className="media-thumb-alt" onClick={(e) => e.stopPropagation()}>
                    <input
                      autoFocus
                      value={altDraft}
                      placeholder="Alt text…"
                      onChange={(e) => setAltDraft(e.target.value)}
                      onBlur={() => commitAlt(img.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") commitAlt(img.id);
                        if (e.key === "Escape") setEditingAltId(null);
                      }}
                    />
                  </div>
                ) : (
                  <div className="media-thumb-alt-label">{img.altText ?? "No alt text"}</div>
                )}
              </div>
            );
          })}
          <button
            type="button"
            className="img-thumb-add"
            onClick={() => fileInputRef.current?.click()}
            aria-label="Upload more images"
          >
            <UploadCloud size={16} color="var(--text-muted)" />
          </button>
        </div>
      )}

      {pendingDeleteId && (
        <CmsConfirmDialog
          title="Delete image"
          message="This image will be permanently removed from the product."
          confirmLabel="Delete"
          onCancel={() => setPendingDeleteId(null)}
          onConfirm={async () => {
            const id = pendingDeleteId;
            setPendingDeleteId(null);
            try {
              await onDelete(id);
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "Failed to delete image");
            }
          }}
        />
      )}
    </div>
  );
}
