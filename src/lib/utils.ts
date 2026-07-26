import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { ImageResponse } from "@/lib/api"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const CURRENCY_SYMBOL: Record<string, string> = { GHS: "₵", USD: "$", EUR: "€", NGN: "₦" };

export const currencySymbol = (code: string | undefined) =>
  (code && CURRENCY_SYMBOL[code]) || code || "";

// images is already position-ordered; position 0 is primary/cover.
export function coverImageUrl(images: ImageResponse[] | undefined, minWidth = 200): string | undefined {
  const img = images?.[0];
  if (!img) return undefined;
  if (img.src) return img.src;
  return (img.variants.find((v) => v.width >= minWidth) ?? img.variants.at(-1))?.url;
}
