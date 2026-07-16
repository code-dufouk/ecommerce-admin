import React from "react";
import { Link } from "wouter";
import { Loader2, AlertTriangle } from "lucide-react";
import { Button as UIButton, type ButtonProps } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb as UIBreadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

// Map the app's semantic variant names onto shadcn Button variants.
const VARIANT_MAP = {
  primary: "default",
  secondary: "outline",
  danger: "destructive",
} as const;

export function Button({
  children,
  variant = "primary",
  isLoading,
  disabled,
  ...props
}: Omit<ButtonProps, "variant"> & {
  variant?: keyof typeof VARIANT_MAP;
  isLoading?: boolean;
}) {
  return (
    <UIButton variant={VARIANT_MAP[variant]} disabled={isLoading || disabled} {...props}>
      {isLoading && <Loader2 className="animate-spin" />}
      {children}
    </UIButton>
  );
}

const STATUS_STYLES: Record<string, string> = {
  active: "bg-success text-success-foreground border-transparent",
  "in stock": "bg-success text-success-foreground border-transparent",
  draft: "bg-warning text-warning-foreground border-transparent",
  "out of stock": "bg-destructive text-destructive-foreground border-transparent",
  inactive: "bg-muted text-muted-foreground border-transparent",
};

export function StatusBadge({ status }: { status: string }) {
  const style = STATUS_STYLES[status.toLowerCase()] ?? "";
  return (
    <Badge variant="secondary" className={cn("rounded-full px-2.5 py-1 text-sm", style)}>
      {status}
    </Badge>
  );
}

export function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <UIBreadcrumb className="mb-6">
      <BreadcrumbList>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <React.Fragment key={index}>
              <BreadcrumbItem>
                {item.href && !isLast ? (
                  <BreadcrumbLink asChild>
                    <Link href={item.href}>{item.label}</Link>
                  </BreadcrumbLink>
                ) : (
                  <BreadcrumbPage>{item.label}</BreadcrumbPage>
                )}
              </BreadcrumbItem>
              {!isLast && <BreadcrumbSeparator />}
            </React.Fragment>
          );
        })}
      </BreadcrumbList>
    </UIBreadcrumb>
  );
}

// ─── Validata CMS primitives (design-handoff fidelity) ──────────────────────

// Normalize an arbitrary status string to a pill key.
export function statusKey(status: string): "active" | "draft" | "out_of_stock" {
  const k = status.toLowerCase().replace(/[\s-]+/g, "_");
  if (k === "active" || k === "published" || k === "in_stock") return "active";
  if (k === "out_of_stock" || k === "oos" || k === "outofstock") return "out_of_stock";
  return "draft";
}

const STATUS_LABELS: Record<string, string> = {
  active: "Active",
  draft: "Draft",
  out_of_stock: "Out of stock",
};

/** Soft-tinted status pill with leading dot (Validata spec). */
export function StatusPill({ status }: { status: string }) {
  const key = statusKey(status);
  return <span className={`pill pill-${key}`}>{STATUS_LABELS[key]}</span>;
}

// Category → [background, foreground] placeholder palette (handoff spec).
export const CAT_COLORS: Record<string, [string, string]> = {
  "T-Shirts": ["#FFE9E3", "#E05530"],
  Pants: ["#EAF3DE", "#2E8A56"],
  Hoodies: ["#FDF0D5", "#C28810"],
  Jackets: ["#CAE6FF", "#3A6F8A"],
  Shorts: ["#EEECEA", "#6E7E88"],
  Dresses: ["#FCEBEB", "#B04545"],
  Knitwear: ["#EDE9FF", "#6A5FC1"],
  Accessories: ["#FFE9E3", "#A83900"],
};

/** Coloured placeholder tile showing the category's first letter. */
export function ProductPlaceholder({ category, large = false }: { category?: string; large?: boolean }) {
  const [bg, fg] = CAT_COLORS[category ?? ""] ?? ["#EEECEA", "#6E7E88"];
  const initial = category ? category[0].toUpperCase() : "?";
  return (
    <div style={{ width: "100%", height: "100%", background: bg, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 25% 75%, ${fg}28 0%, transparent 65%)` }} />
      <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: large ? 46 : 22, color: fg, opacity: 0.55, position: "relative", letterSpacing: -1 }}>
        {initial}
      </span>
    </div>
  );
}

/**
 * Validata archive/delete confirm dialog — navy scrim + 400px card.
 * Render conditionally (only when open).
 */
export function CmsConfirmDialog({
  title,
  message,
  confirmLabel = "Archive",
  onConfirm,
  onCancel,
}: {
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="cms-dialog-scrim" onClick={onCancel}>
      <div className="cms-dialog cms-scope" onClick={(e) => e.stopPropagation()}>
        <div className="cms-dialog-head">
          <span className="cms-dialog-icon"><AlertTriangle size={22} /></span>
          <div>
            <div className="cms-dialog-title">{title}</div>
            <div className="cms-dialog-sub">{message}</div>
          </div>
        </div>
        <div className="cms-dialog-foot">
          <button className="btn btn-ghost" onClick={onCancel}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}

export function ConfirmDialog({
  isOpen,
  title,
  body,
  onConfirm,
  onCancel,
}: {
  isOpen: boolean;
  title: string;
  body: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <AlertDialog open={isOpen} onOpenChange={(open) => !open && onCancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{body}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Confirm
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
