import React, { useState, useEffect, useMemo } from "react";
import { useParams, useLocation } from "wouter";
import { AdminLayout } from "@/components/layout";
import { Breadcrumb, ProductPlaceholder } from "@/components/shared";
import {
  ArrowLeft,
  Save,
  SlidersHorizontal,
  Plus,
  X,
  Trash2,
  Layers,
} from "lucide-react";
import { toast } from "sonner";
import * as queries from "@/lib/queries";

type Option = { id: number; name: string; values: string[] };
type Combo = { label: string; keys: string[] };
type Row = { id: string; label: string; keys: string[]; sku: string; price: string; stock: string; available: boolean };

function generateCombos(options: Option[]): Combo[] {
  const active = options.filter((o) => o.values.length > 0);
  if (active.length === 0) return [];
  const [first, ...rest] = active;
  if (rest.length === 0) return first.values.map((v) => ({ label: v, keys: [v] }));
  const restCombos = generateCombos(rest);
  return first.values.flatMap((v) =>
    restCombos.map((c) => ({ label: `${v} / ${c.label}`, keys: [v, ...c.keys] })),
  );
}

function skuSuffix(keys: string[]) {
  return keys.map((k) => k.toUpperCase().replace(/\s+/g, "").slice(0, 3)).join("-");
}

// Map an option set to which axis is size vs color (backend supports those two).
function axisIndices(options: Option[]) {
  const active = options.filter((o) => o.values.length > 0);
  let sizeIdx = active.findIndex((o) => /size/i.test(o.name));
  let colorIdx = active.findIndex((o) => /colou?r/i.test(o.name));
  if (sizeIdx === -1) sizeIdx = 0;
  if (colorIdx === -1) colorIdx = active.length > 1 ? 1 : -1;
  return { sizeIdx, colorIdx };
}

export default function Variants() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const [saving, setSaving] = useState(false);

  const { data: product, isLoading } = queries.useProduct(id || "");
  const { data: categories = [] } = queries.useCategories();
  const addVariantsBatchMutation = queries.useAddVariantsBatch();
  const removeVariantMutation = queries.useRemoveVariant();

  const existingSizes = useMemo(
    () => [...new Set((product?.variants ?? []).map((v) => v.size).filter(Boolean))],
    [product],
  );
  const existingColors = useMemo(
    () => [...new Set((product?.variants ?? []).map((v) => v.color).filter(Boolean))],
    [product],
  );

  const skuBase = useMemo(() => {
    const base = product?.variants?.[0]?.sku?.split("-")[0];
    if (base) return base;
    return (product?.name ?? "SKU").replace(/\s+/g, "").slice(0, 3).toUpperCase() || "SKU";
  }, [product]);

  const defaultPrice = product?.price?.amount ?? 0;
  const categoryName = useMemo(
    () => categories.find((c) => c.id === product?.categoryId)?.name,
    [categories, product],
  );

  const [options, setOptions] = useState<Option[]>([]);
  const [rows, setRows] = useState<Row[]>([]);
  const [newValInputs, setNewValInputs] = useState<Record<number, string>>({});
  const [addingVal, setAddingVal] = useState<Record<number, boolean>>({});
  const [seeded, setSeeded] = useState(false);

  // Seed options once the product loads.
  useEffect(() => {
    if (!product || seeded) return;
    setOptions([
      { id: 1, name: "Size", values: existingSizes.length ? existingSizes : ["XS", "S", "M", "L", "XL"] },
      { id: 2, name: "Color", values: existingColors.length ? existingColors : ["Black", "White", "Navy"] },
    ]);
    setSeeded(true);
  }, [product, seeded, existingSizes, existingColors]);

  // Re-sync rows whenever options change — preserve existing edits by label.
  useEffect(() => {
    if (!product) return;
    const combos = generateCombos(options);
    const { sizeIdx, colorIdx } = axisIndices(options);
    setRows((prev) =>
      combos.map((c, i) => {
        const kept = prev.find((r) => r.label === c.label);
        if (kept) return kept;
        const size = sizeIdx >= 0 ? c.keys[sizeIdx] : "";
        const color = colorIdx >= 0 ? c.keys[colorIdx] : "";
        const ex = product.variants.find((v) => v.size === size && v.color === color);
        return {
          id: `${c.label}-${i}`,
          label: c.label,
          keys: c.keys,
          sku: ex?.sku ?? `${skuBase}-${skuSuffix(c.keys)}`,
          price: (ex?.priceOverride?.amount ?? defaultPrice).toFixed(2),
          stock: "10",
          available: true,
        };
      }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(options), product]);

  const updateRow = (rowId: string, key: keyof Row, val: string | boolean) =>
    setRows((rs) => rs.map((r) => (r.id === rowId ? { ...r, [key]: val } : r)));

  const commitValue = (optId: number) => {
    const val = (newValInputs[optId] || "").trim();
    if (val) {
      setOptions((os) => os.map((o) => (o.id === optId && !o.values.includes(val) ? { ...o, values: [...o.values, val] } : o)));
    }
    setNewValInputs((m) => ({ ...m, [optId]: "" }));
    setAddingVal((m) => ({ ...m, [optId]: false }));
  };
  const removeValue = (optId: number, val: string) =>
    setOptions((os) => os.map((o) => (o.id === optId ? { ...o, values: o.values.filter((v) => v !== val) } : o)));
  const removeOption = (optId: number) => setOptions((os) => os.filter((o) => o.id !== optId));
  const addOption = () => setOptions((os) => [...os, { id: os.reduce((m, o) => Math.max(m, o.id), 0) + 1, name: "Option", values: [] }]);
  const updateOptName = (optId: number, name: string) =>
    setOptions((os) => os.map((o) => (o.id === optId ? { ...o, name } : o)));

  const handleSave = async () => {
    if (!id || !product) return;
    const { sizeIdx, colorIdx } = axisIndices(options);
    const active = options.filter((o) => o.values.length > 0);
    const matrix = rows.map((r) => ({
      size: sizeIdx >= 0 ? r.keys[sizeIdx] ?? "" : "",
      color: colorIdx >= 0 ? r.keys[colorIdx] ?? "" : "",
      keys: r.keys,
      sku: r.sku,
    }));

    try {
      setSaving(true);
      const existingByKey = Object.fromEntries(product.variants.map((v) => [`${v.color}__${v.size}`, v]));
      const matrixKeys = new Set(matrix.map((r) => `${r.color}__${r.size}`));

      const toAdd = matrix
        .filter((row) => !existingByKey[`${row.color}__${row.size}`])
        .map((row) => {
          const values: Record<string, string> = {};
          row.keys.forEach((k, i) => { if (active[i]) values[active[i].name] = k; });
          return { axisValues: { values } };
        });
      if (toAdd.length > 0) {
        await addVariantsBatchMutation.mutateAsync({ productId: id, data: toAdd });
      }
      for (const variant of product.variants) {
        if (!matrixKeys.has(`${variant.color}__${variant.size}`)) {
          await removeVariantMutation.mutateAsync({ productId: id, variantId: variant.id });
        }
      }
      toast.success("Variants saved");
    } catch (error) {
      toast.error("Failed to save variants");
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const goBack = () => setLocation(`/admin/products/${id}/edit`);

  if (isLoading) {
    return <AdminLayout title="Variants"><div className="cms-scope cms-empty">Loading…</div></AdminLayout>;
  }
  if (!product) {
    return (
      <AdminLayout title="Variants">
        <div className="cms-scope cms-empty">
          <div className="cms-empty-title">Product not found</div>
        </div>
      </AdminLayout>
    );
  }

  const combos = generateCombos(options);

  return (
    <AdminLayout title="Variants">
      <Breadcrumb
        items={[
          { label: "Products", href: "/admin/products" },
          { label: product.name, href: `/admin/products/${id}/edit` },
          { label: "Variants" },
        ]}
      />

      <div className="cms-scope">
        {/* Page header */}
        <div className="cms-page-head">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button className="btn-icon" onClick={goBack} style={{ flexShrink: 0 }} title="Back">
              <ArrowLeft size={16} />
            </button>
            <div>
              <h1 className="cms-page-title">Manage variants</h1>
              <p className="cms-page-sub">
                {product.name} · <span style={{ fontFamily: "var(--font-mono)", fontSize: 12 }}>{skuBase}</span> · {rows.length} variant{rows.length !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
          <div className="cms-page-actions">
            <button className="btn btn-ghost" onClick={goBack}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}><Save size={15} /> Save variants</button>
          </div>
        </div>

        {/* Options card */}
        <div className="form-card" style={{ marginBottom: 16 }}>
          <div className="form-card-head">
            <SlidersHorizontal size={14} color="var(--orange)" />
            <h3 className="form-card-title">Variant options</h3>
            <span style={{ fontSize: 12, color: "var(--text-secondary)", marginLeft: "auto" }}>
              {combos.length} combination{combos.length !== 1 ? "s" : ""} will be generated
            </span>
          </div>
          <div className="form-card-body">
            {options.map((opt) => (
              <div key={opt.id} className="opt-row">
                <input className="opt-name-input" value={opt.name} onChange={(e) => updateOptName(opt.id, e.target.value)} title="Option name" />
                <div style={{ flex: 1, display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
                  {opt.values.map((v) => (
                    <span key={v} className="v-chip">
                      {v}
                      <button className="v-chip-x" onClick={() => removeValue(opt.id, v)}><X size={10} /></button>
                    </span>
                  ))}
                  {addingVal[opt.id] ? (
                    <input
                      className="ff-input"
                      style={{ width: 90, height: 30, padding: "0 8px", fontSize: 13 }}
                      value={newValInputs[opt.id] || ""}
                      onChange={(e) => setNewValInputs((m) => ({ ...m, [opt.id]: e.target.value }))}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") commitValue(opt.id);
                        if (e.key === "Escape") { setNewValInputs((m) => ({ ...m, [opt.id]: "" })); setAddingVal((m) => ({ ...m, [opt.id]: false })); }
                      }}
                      onBlur={() => commitValue(opt.id)}
                      autoFocus
                      placeholder="Value…"
                    />
                  ) : (
                    <button className="v-chip v-chip-add" onClick={() => setAddingVal((m) => ({ ...m, [opt.id]: true }))}>
                      <Plus size={11} /> Add value
                    </button>
                  )}
                </div>
                {options.length > 1 && (
                  <button className="btn-icon danger" onClick={() => removeOption(opt.id)} title="Remove option"><Trash2 size={13} /></button>
                )}
              </div>
            ))}
            {options.length < 3 && (
              <button className="variants-add-opt" onClick={addOption}><Plus size={14} color="var(--orange)" /> Add option</button>
            )}
          </div>
        </div>

        {/* Combinations table */}
        {rows.length > 0 ? (
          <div className="cms-table-wrap">
            <table className="cms-tbl">
              <thead>
                <tr>
                  <th style={{ width: 56 }}>Image</th>
                  <th>Variant</th>
                  <th style={{ width: 170 }}>SKU</th>
                  <th style={{ width: 120 }}>Price</th>
                  <th style={{ width: 96 }}>Stock</th>
                  <th style={{ width: 90, textAlign: "center" }}>Available</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <div style={{ width: 44, height: 44, borderRadius: "var(--r-sm)", border: "1px solid var(--border)", overflow: "hidden", flexShrink: 0 }}>
                        {product.images?.[0] ? (
                          <img src={product.images[0]} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        ) : (
                          <ProductPlaceholder category={categoryName} />
                        )}
                      </div>
                    </td>
                    <td><span style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 13.5 }}>{row.label}</span></td>
                    <td>
                      <input className="tbl-input mono" value={row.sku} onChange={(e) => updateRow(row.id, "sku", e.target.value)} />
                    </td>
                    <td>
                      <div className="tbl-price-wrap">
                        <span className="tbl-price-pre">$</span>
                        <input type="number" value={row.price} onChange={(e) => updateRow(row.id, "price", e.target.value)} min="0" step="0.01" />
                      </div>
                    </td>
                    <td>
                      <input className="tbl-input" type="number" value={row.stock} onChange={(e) => updateRow(row.id, "stock", e.target.value)} min="0" style={{ width: 70 }} />
                    </td>
                    <td style={{ textAlign: "center" }}>
                      <button
                        className={`v-toggle${row.available ? " on" : ""}`}
                        onClick={() => updateRow(row.id, "available", !row.available)}
                        title={row.available ? "Mark unavailable" : "Mark available"}
                      >
                        <div className="v-toggle-knob" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="cms-table-wrap">
            <div className="cms-empty">
              <Layers size={28} color="var(--text-muted)" />
              <div className="cms-empty-title">No combinations yet</div>
              <div className="cms-empty-sub">Add values to the options above to generate variant rows</div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="form-footer" style={{ marginTop: 16 }}>
          <button className="btn btn-ghost" onClick={goBack}><ArrowLeft size={15} /> Back to product</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}><Save size={15} /> Save variants</button>
        </div>
      </div>
    </AdminLayout>
  );
}
