import React from "react";
import { Link } from "wouter";
import { Loader2 } from "lucide-react";

export function Button({ 
  children, 
  variant = "primary", 
  className = "", 
  isLoading,
  ...props 
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "danger", isLoading?: boolean }) {
  const baseStyle = "h-[40px] px-5 rounded-sm text-[14px] font-medium inline-flex items-center justify-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-black text-white hover:bg-gray-800",
    secondary: "bg-white text-black border border-black hover:bg-gray-50",
    danger: "bg-[#d7373c] text-white hover:bg-red-700"
  };

  return (
    <button className={`${baseStyle} ${variants[variant]} ${className}`} disabled={isLoading || props.disabled} {...props}>
      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export function StatusBadge({ status }: { status: string }) {
  let style = "bg-[#e5e5e5] text-[#222222]";
  
  const lowerStatus = status.toLowerCase();
  if (lowerStatus === "active" || lowerStatus === "in stock") {
    style = "bg-[#027d48] text-white";
  } else if (lowerStatus === "draft") {
    style = "bg-[#ede735] text-black";
  } else if (lowerStatus === "inactive" || lowerStatus === "out of stock") {
    style = "bg-[#e5e5e5] text-[#222222]";
  }

  return (
    <span className={`inline-flex px-2.5 py-1 text-[14px] rounded-full whitespace-nowrap ${style}`}>
      {status}
    </span>
  );
}

export function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <div className="flex items-center text-[14px] text-[#696969] mb-6">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <React.Fragment key={index}>
            {item.href && !isLast ? (
              <Link href={item.href} className="hover:text-black transition-colors">
                {item.label}
              </Link>
            ) : (
              <span className={isLast ? "text-black font-medium" : ""}>{item.label}</span>
            )}
            {!isLast && <span className="px-2">/</span>}
          </React.Fragment>
        );
      })}
    </div>
  );
}

export function ConfirmDialog({ 
  isOpen, 
  title, 
  body, 
  onConfirm, 
  onCancel 
}: { 
  isOpen: boolean; 
  title: string; 
  body: string; 
  onConfirm: () => void; 
  onCancel: () => void; 
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white max-w-[480px] w-full p-8 rounded-sm shadow-xl">
        <h2 className="text-[20px] font-medium mb-4">{title}</h2>
        <p className="text-[16px] text-[#222222] mb-8">{body}</p>
        <div className="flex justify-end gap-4">
          <Button variant="secondary" onClick={onCancel}>Cancel</Button>
          <Button variant="danger" onClick={onConfirm}>Confirm</Button>
        </div>
      </div>
    </div>
  );
}
