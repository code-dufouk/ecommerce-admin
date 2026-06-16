import React, { useState } from "react";
import { UploadCloud, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select as SelectRoot,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export function FormSection({
  title,
  helperText,
  children,
  className,
}: {
  title: string;
  helperText?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-xl">{title}</CardTitle>
        {helperText && <CardDescription>{helperText}</CardDescription>}
      </CardHeader>
      <CardContent className="flex flex-col gap-5">{children}</CardContent>
    </Card>
  );
}

export function TextInput({
  label,
  error,
  id,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string }) {
  const inputId = id ?? (label ? `field-${label.replace(/\s+/g, "-").toLowerCase()}` : undefined);
  return (
    <div className="flex flex-col gap-2">
      {label && <Label htmlFor={inputId}>{label}</Label>}
      <Input
        id={inputId}
        aria-invalid={!!error}
        className={cn(error && "border-destructive focus-visible:ring-destructive", className)}
        {...props}
      />
      {error && <p className="text-destructive text-[13px]">{error}</p>}
    </div>
  );
}

export function TextArea({
  label,
  error,
  id,
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; error?: string }) {
  const areaId = id ?? (label ? `field-${label.replace(/\s+/g, "-").toLowerCase()}` : undefined);
  return (
    <div className="flex flex-col gap-2">
      {label && <Label htmlFor={areaId}>{label}</Label>}
      <Textarea
        id={areaId}
        aria-invalid={!!error}
        className={cn("min-h-[100px]", error && "border-destructive focus-visible:ring-destructive", className)}
        {...props}
      />
      {error && <p className="text-destructive text-[13px]">{error}</p>}
    </div>
  );
}

export type SelectOption = { value: string; label: string };

export function Select({
  label,
  error,
  value,
  onValueChange,
  options,
  placeholder = "Select...",
}: {
  label?: string;
  error?: string;
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      {label && <Label>{label}</Label>}
      <SelectRoot value={value} onValueChange={onValueChange}>
        <SelectTrigger aria-invalid={!!error} className={cn(error && "border-destructive focus:ring-destructive")}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </SelectRoot>
      {error && <p className="text-destructive text-[13px]">{error}</p>}
    </div>
  );
}

export function ImageUploader({
  images,
  onChange,
  multiple = false,
  onFilesSelected,
}: {
  images: string[];
  onChange: (imgs: string[]) => void;
  multiple?: boolean;
  onFilesSelected?: (files: File[]) => void;
}) {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith("image/"));
    if (files.length > 0) {
      if (onFilesSelected) {
        onFilesSelected(multiple ? files : [files[0]]);
      } else {
        // Fallback: just track filenames
        const newImages = files.map(f => URL.createObjectURL(f));
        onChange(multiple ? [...images, ...newImages] : newImages);
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.currentTarget.files || []);
    if (files.length > 0) {
      if (onFilesSelected) {
        onFilesSelected(multiple ? files : [files[0]]);
      } else {
        const newImages = files.map(f => URL.createObjectURL(f));
        onChange(multiple ? [...images, ...newImages] : newImages);
      }
    }
  };

  const removeImage = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
  };

  return (
    <div>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple={multiple}
        onChange={handleFileSelect}
        className="hidden"
      />
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className="border-2 border-dashed border-input hover:border-foreground rounded-md min-h-[160px] flex flex-col items-center justify-center cursor-pointer bg-muted/40 transition-colors p-4 text-center"
      >
        <UploadCloud className="text-muted-foreground mb-2" size={32} />
        <span className="text-sm text-muted-foreground">Drop image or click to upload</span>
      </div>

      {images.length > 0 && (
        <div className={cn("mt-4 grid gap-4", multiple ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4" : "grid-cols-1 max-w-[200px]")}>
          {images.map((img, i) => (
            <div key={i} className="relative group border border-input rounded-md p-2 bg-background flex items-center justify-center">
              <img src={img} alt="Uploaded" className="w-[96px] h-[96px] object-cover" />
              <button
                type="button"
                onClick={() => removeImage(i)}
                className="absolute top-1 right-1 bg-background border border-input rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-muted"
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

export { Label };
