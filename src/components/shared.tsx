import React from "react";
import { Link } from "wouter";
import { Loader2 } from "lucide-react";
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
