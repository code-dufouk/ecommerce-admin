import React, { useState } from "react";
import { UploadCloud, X } from "lucide-react";

export function FormSection({ title, helperText, children, className = "" }: { title: string, helperText?: string, children: React.ReactNode, className?: string }) {
  return (
    <div className={`bg-white border border-[#e5e5e5] rounded-sm p-6 ${className}`}>
      <div className="mb-6">
        <h2 className="text-[20px] font-medium">{title}</h2>
        {helperText && <p className="text-[14px] text-[#696969] mt-1">{helperText}</p>}
      </div>
      <div className="flex flex-col gap-5">
        {children}
      </div>
    </div>
  );
}

export function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-[13px] font-medium uppercase tracking-[0.04em] mb-2 text-black">
      {children}
    </label>
  );
}

export function TextInput({ label, error, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string }) {
  return (
    <div>
      {label && <Label>{label}</Label>}
      <input 
        className={`w-full h-[40px] px-3 border rounded-sm text-[16px] tracking-[-0.02em] transition-colors focus:outline-none ${error ? 'border-[#d7373c]' : 'border-[#e5e5e5] focus:border-black'}`}
        {...props} 
      />
      {error && <p className="text-[#d7373c] text-[13px] mt-1">{error}</p>}
    </div>
  );
}

export function TextArea({ label, error, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; error?: string }) {
  return (
    <div>
      {label && <Label>{label}</Label>}
      <textarea 
        className={`w-full p-3 border rounded-sm text-[16px] tracking-[-0.02em] transition-colors focus:outline-none min-h-[100px] resize-y ${error ? 'border-[#d7373c]' : 'border-[#e5e5e5] focus:border-black'}`}
        {...props} 
      />
      {error && <p className="text-[#d7373c] text-[13px] mt-1">{error}</p>}
    </div>
  );
}

export function Select({ label, error, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      {label && <Label>{label}</Label>}
      <select 
        className={`w-full h-[40px] px-3 border rounded-sm text-[16px] tracking-[-0.02em] bg-white transition-colors focus:outline-none appearance-none ${error ? 'border-[#d7373c]' : 'border-[#e5e5e5] focus:border-black'}`}
        {...props} 
      >
        {children}
      </select>
      {error && <p className="text-[#d7373c] text-[13px] mt-1">{error}</p>}
    </div>
  );
}

export function ImageUploader({ images, onChange, multiple = false }: { images: string[], onChange: (imgs: string[]) => void, multiple?: boolean }) {
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    // Mock upload
    const mockNewImage = "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=150&q=80";
    if (multiple) {
      onChange([...images, mockNewImage]);
    } else {
      onChange([mockNewImage]);
    }
  };

  const removeImage = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
  };

  return (
    <div>
      <div 
        onDragOver={(e) => e.preventDefault()} 
        onDrop={handleDrop}
        onClick={() => handleDrop({ preventDefault: () => {} } as any)}
        className="border-2 border-dashed border-[#e5e5e5] hover:border-black rounded-sm min-h-[160px] flex flex-col items-center justify-center cursor-pointer bg-[#f5f5f5] transition-colors p-4 text-center"
      >
        <UploadCloud className="text-[#696969] mb-2" size={32} />
        <span className="text-[14px] text-[#696969]">Drop image or click to upload</span>
      </div>
      
      {images.length > 0 && (
        <div className={`mt-4 grid gap-4 ${multiple ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4' : 'grid-cols-1 max-w-[200px]'}`}>
          {images.map((img, i) => (
            <div key={i} className="relative group border border-[#e5e5e5] rounded-sm p-2 bg-white flex items-center justify-center">
              <img src={img} alt="Uploaded" className="w-[96px] h-[96px] object-cover" />
              <button 
                type="button"
                onClick={() => removeImage(i)}
                className="absolute top-1 right-1 bg-white border border-[#e5e5e5] rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-100"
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
