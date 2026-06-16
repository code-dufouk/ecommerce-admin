import React, { useState, forwardRef, useImperativeHandle } from "react";
import { Label, TextInput } from "./form-controls";
import { Trash2 } from "lucide-react";
import { Button } from "./shared";

type VariantFields = { sku: string; price: number; stock: number };

const variantKey = (color: string, size: string) => `${color}__${size}`;

export interface VariantRow {
  color: string;
  size: string;
  sku: string;
  price: number;
  stock: number;
}

export interface VariantEditorHandle {
  getMatrix(): VariantRow[];
}

type Props = {
  initialColors?: string[];
  initialSizes?: string[];
  initialVariants?: Array<{ color: string; size: string; sku: string; priceOverride?: { amount: number } }>;
};

export const VariantEditor = forwardRef<VariantEditorHandle, Props>(function VariantEditor(
  { initialColors = ["Black", "White"], initialSizes = ["S", "M", "L"], initialVariants },
  ref
) {
  const [colors, setColors] = useState<string[]>(initialColors);
  const [sizes, setSizes] = useState<string[]>(initialSizes);

  const [edits, setEdits] = useState<Record<string, VariantFields>>(() => {
    if (!initialVariants) return {};
    return Object.fromEntries(
      initialVariants.map(v => [
        variantKey(v.color, v.size),
        { sku: v.sku, price: v.priceOverride?.amount ?? 50, stock: 10 },
      ])
    );
  });

  const [colorInput, setColorInput] = useState("");
  const [sizeInput, setSizeInput] = useState("");

  const updateVariant = (key: string, patch: Partial<VariantFields>, base: VariantFields) => {
    setEdits(prev => ({ ...prev, [key]: { ...base, ...prev[key], ...patch } }));
  };

  const handleAddColor = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && colorInput.trim()) {
      e.preventDefault();
      if (!colors.includes(colorInput.trim())) setColors([...colors, colorInput.trim()]);
      setColorInput("");
    }
  };

  const handleAddSize = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && sizeInput.trim()) {
      e.preventDefault();
      if (!sizes.includes(sizeInput.trim())) setSizes([...sizes, sizeInput.trim()]);
      setSizeInput("");
    }
  };

  const variants: Array<VariantFields & { color: string; size: string; key: string }> = [];
  for (const c of (colors.length ? colors : ["Default"])) {
    for (const s of (sizes.length ? sizes : ["Default"])) {
      const key = variantKey(c, s);
      const base: VariantFields = {
        sku: `SKU-${c.charAt(0).toUpperCase()}-${s}`,
        price: 50,
        stock: 10,
      };
      variants.push({ color: c, size: s, key, ...base, ...edits[key] });
    }
  }

  useImperativeHandle(ref, () => ({
    getMatrix: () =>
      variants.map(v => ({
        color: v.color,
        size: v.size,
        sku: v.sku,
        price: v.price,
        stock: v.stock,
      })),
  }));

  return (
    <div>
      <div className="grid grid-cols-2 gap-6 mb-8">
        <div>
          <Label>Colors</Label>
          <div className="flex flex-wrap gap-2 mb-2">
            {colors.map(c => (
              <span key={c} className="bg-muted px-3 py-1 text-[13px] rounded-sm flex items-center gap-2">
                {c}
                <button onClick={() => setColors(colors.filter(x => x !== c))} className="text-muted-foreground hover:text-foreground">
                  <Trash2 size={12} />
                </button>
              </span>
            ))}
          </div>
          <TextInput
            placeholder="Type color and press Enter"
            value={colorInput}
            onChange={e => setColorInput(e.target.value)}
            onKeyDown={handleAddColor}
          />
        </div>
        <div>
          <Label>Sizes</Label>
          <div className="flex flex-wrap gap-2 mb-2">
            {sizes.map(s => (
              <span key={s} className="bg-muted px-3 py-1 text-[13px] rounded-sm flex items-center gap-2">
                {s}
                <button onClick={() => setSizes(sizes.filter(x => x !== s))} className="text-muted-foreground hover:text-foreground">
                  <Trash2 size={12} />
                </button>
              </span>
            ))}
          </div>
          <TextInput
            placeholder="Type size and press Enter"
            value={sizeInput}
            onChange={e => setSizeInput(e.target.value)}
            onKeyDown={handleAddSize}
          />
        </div>
      </div>

      <div className="w-full bg-card border border-border rounded-sm overflow-hidden overflow-x-auto">
        <table className="w-full text-left min-w-[600px] border-collapse">
          <thead>
            <tr className="bg-muted border-b border-border">
              <th className="py-3 px-4 text-[13px] font-medium uppercase tracking-[0.04em] text-foreground">Variant</th>
              <th className="py-3 px-4 text-[13px] font-medium uppercase tracking-[0.04em] text-foreground">SKU</th>
              <th className="py-3 px-4 text-[13px] font-medium uppercase tracking-[0.04em] text-foreground w-[120px]">Price</th>
              <th className="py-3 px-4 text-[13px] font-medium uppercase tracking-[0.04em] text-foreground w-[120px]">Stock</th>
            </tr>
          </thead>
          <tbody>
            {variants.map(v => {
              const base: VariantFields = { sku: v.sku, price: v.price, stock: v.stock };
              return (
                <tr key={v.key} className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors">
                  <td className="py-3 px-4 text-[14px]">
                    {v.color !== "Default" ? v.color : ""} {v.size !== "Default" ? v.size : ""}
                    {v.color === "Default" && v.size === "Default" ? "Default Variant" : ""}
                  </td>
                  <td className="py-3 px-4">
                    <input type="text" value={v.sku} onChange={e => updateVariant(v.key, { sku: e.target.value }, base)} className="w-full h-[32px] px-2 border border-border rounded-sm text-[14px] focus:outline-none focus:border-ring" />
                  </td>
                  <td className="py-3 px-4">
                    <input type="number" value={v.price} onChange={e => updateVariant(v.key, { price: Number(e.target.value) }, base)} className="w-full h-[32px] px-2 border border-border rounded-sm text-[14px] focus:outline-none focus:border-ring" />
                  </td>
                  <td className="py-3 px-4">
                    <input type="number" value={v.stock} onChange={e => updateVariant(v.key, { stock: Number(e.target.value) }, base)} className="w-full h-[32px] px-2 border border-border rounded-sm text-[14px] focus:outline-none focus:border-ring" />
                  </td>
                </tr>
              );
            })}
            {variants.length === 0 && (
              <tr>
                <td colSpan={4} className="py-8 text-center text-muted-foreground text-[14px]">No variants. Add options above.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
});
