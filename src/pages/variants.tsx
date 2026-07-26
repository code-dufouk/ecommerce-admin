import React, { useState, useEffect, useMemo } from "react";
import { useParams, useLocation } from "wouter";
import { AdminLayout } from "@/components/layout";
import { Breadcrumb, ProductPlaceholder } from "@/components/shared";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { MediaGallery } from "@/components/media-gallery";
import {
  ArrowLeft,
  Save,
  SlidersHorizontal,
  Layers,
  Image as ImageIcon,
  RefreshCw,
  Plus,
  Info,
} from "lucide-react";
import { toast } from "sonner";
import * as queries from "@/lib/queries";
import type { ProductAxisResponse, Variant } from "@/lib/api";
import { coverImageUrl, currencySymbol } from "@/lib/utils";

type Combo = { valueIds: Record<string, string>; label: string };
type Row = {
  id: string;
  combo: Combo;
  sku: string;
  price: string;
  stock: string;
  available: boolean;
  manualSku: boolean;
  included: boolean;
};

// Cartesian product over axes that have at least one value selected — an axis
// with nothing selected is dropped from the matrix entirely, not treated as zero combos.
function generateCombos(axes: ProductAxisResponse[], selection: Record<string, Set<string>>): Combo[] {
  const active = axes.filter((a) => (selection[a.id]?.size ?? 0) > 0);
  if (active.length === 0) return [];
  const [first, ...rest] = active;
  const firstVals = first.allowedValues.filter((v) => selection[first.id].has(v.id));
  if (rest.length === 0) {
    return firstVals.map((v) => ({ valueIds: { [first.id]: v.id }, label: v.name }));
  }
  const restCombos = generateCombos(rest, selection);
  return firstVals.flatMap((v) =>
    restCombos.map((c) => ({ valueIds: { [first.id]: v.id, ...c.valueIds }, label: `${v.name} / ${c.label}` })),
  );
}

function comboId(combo: Combo) {
  return Object.keys(combo.valueIds).sort().map((k) => combo.valueIds[k]).join("__");
}

function comboSkuSuffix(axes: ProductAxisResponse[], combo: Combo) {
  return axes
    .filter((a) => combo.valueIds[a.id])
    .map((a) => {
      const val = a.allowedValues.find((v) => v.id === combo.valueIds[a.id]);
      return (val?.code ?? "").toUpperCase().replace(/\s+/g, "").slice(0, 3);
    })
    .join("-");
}

function variantMatchesCombo(variant: Variant, combo: Combo) {
  const comboAxisIds = Object.keys(combo.valueIds);
  const variantAxisIds = Object.keys(variant.axisValues);
  if (comboAxisIds.length !== variantAxisIds.length) return false;
  return comboAxisIds.every((axisId) => variant.axisValues[axisId]?.id === combo.valueIds[axisId]);
}

// Cosmetic SKU pattern support (Flow A toolbar). Never sent to the server —
// AddVariantRequest only carries axisValues, the backend assigns the real SKU.
function defaultSkuPattern(axes: ProductAxisResponse[], base: string) {
  return [base, ...axes.map((a) => `{${a.name.toUpperCase()}}`)].join("-");
}

function applyPattern(pattern: string, axes: ProductAxisResponse[], combo: Combo) {
  let out = pattern;
  for (const axis of axes) {
    const valueId = combo.valueIds[axis.id];
    const val = axis.allowedValues.find((v) => v.id === valueId);
    const code = (val?.code ?? val?.name ?? "").toUpperCase().replace(/\s+/g, "");
    out = out.replace(new RegExp(`\\{${axis.name.toUpperCase()}\\}`, "g"), code);
  }
  return out;
}

function comboFromValues(axes: ProductAxisResponse[], values: Record<string, string>): Combo | null {
  if (axes.some((a) => !values[a.id])) return null;
  const label = axes
    .map((a) => a.allowedValues.find((v) => v.id === values[a.id])?.name)
    .filter(Boolean)
    .join(" / ");
  return { valueIds: { ...values }, label };
}

export default function Variants() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const [saving, setSaving] = useState(false);
  const [flow, setFlow] = useState<"bulk" | "single">("bulk");

  const { data: product, isLoading } = queries.useProduct(id || "");
  const { data: categories = [] } = queries.useCategories();
  const addVariantsBatchMutation = queries.useAddVariantsBatch();
  const removeVariantMutation = queries.useRemoveVariant();
  const uploadVariantImageMutation = queries.useUploadVariantImage();
  const deleteVariantImageMutation = queries.useDeleteVariantImage();
  const reorderVariantImagesMutation = queries.useReorderVariantImages();
  const updateVariantAltTextMutation = queries.useUpdateVariantImageAltText();
  const [imagesVariantId, setImagesVariantId] = useState<string | null>(null);

  const skuBase = useMemo(() => {
    const base = product?.variants?.[0]?.sku?.split("-")[0];
    if (base) return base;
    return (product?.name ?? "SKU").replace(/\s+/g, "").slice(0, 3).toUpperCase() || "SKU";
  }, [product]);

  const defaultPrice = product?.price?.amount ?? 0;
  const [skuPattern, setSkuPattern] = useState("");
  useEffect(() => {
    if (product && !skuPattern) setSkuPattern(defaultSkuPattern(product.axes, skuBase));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product]);

  const [singleValues, setSingleValues] = useState<Record<string, string>>({});
  const [singleSeeded, setSingleSeeded] = useState(false);
  useEffect(() => {
    if (!product || singleSeeded || product.axes.length === 0) return;
    const initial: Record<string, string> = {};
    product.axes.forEach((axis) => {
      if (axis.allowedValues[0]) initial[axis.id] = axis.allowedValues[0].id;
    });
    setSingleValues(initial);
    setSingleSeeded(true);
  }, [product, singleSeeded]);
  const categoryName = useMemo(
    () => categories.find((c) => c.id === product?.categoryId)?.name,
    [categories, product],
  );

  // Which of each axis's allowed values are included in the generated matrix.
  // Axes and their allowed values are fixed at product creation — there is no
  // endpoint to add a new one here, so this only toggles existing values on/off.
  const [selection, setSelection] = useState<Record<string, Set<string>>>({});
  const [rows, setRows] = useState<Row[]>([]);
  const [seeded, setSeeded] = useState(false);

  useEffect(() => {
    if (!product || seeded) return;
    const sel: Record<string, Set<string>> = {};
    product.axes.forEach((axis) => {
      sel[axis.id] = new Set(axis.allowedValues.map((v) => v.id));
    });
    setSelection(sel);
    setSeeded(true);
  }, [product, seeded]);

  const selectionKey = JSON.stringify(
    Object.fromEntries(Object.entries(selection).map(([k, s]) => [k, [...s].sort()])),
  );

  // Re-sync rows whenever the selected values change — preserve existing edits by combo id.
  useEffect(() => {
    if (!product) return;
    const combos = generateCombos(product.axes, selection);
    setRows((prev) =>
      combos.map((c) => {
        const cid = comboId(c);
        const kept = prev.find((r) => r.id === cid);
        if (kept) return kept;
        const existing = product.variants.find((v) => variantMatchesCombo(v, c));
        return {
          id: cid,
          combo: c,
          sku: existing?.sku ?? `${skuBase}-${comboSkuSuffix(product.axes, c)}`,
          price: (existing?.priceOverride?.amount ?? defaultPrice).toFixed(2),
          stock: "10",
          available: true,
          manualSku: false,
          included: true,
        };
      }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectionKey, product]);

  const updateRow = (rowId: string, key: keyof Row, val: string | boolean) =>
    setRows((rs) =>
      rs.map((r) =>
        r.id === rowId ? { ...r, [key]: val, ...(key === "sku" ? { manualSku: true } : {}) } : r,
      ),
    );

  // Regenerate SKUs from the pattern for rows the user hasn't hand-edited.
  // Cosmetic only — SKU is never sent to the server (see defaultSkuPattern).
  const regenerateSkus = () => {
    if (!product) return;
    setRows((rs) =>
      rs.map((r) => {
        const exists = product.variants.some((v) => variantMatchesCombo(v, r.combo));
        if (exists || r.manualSku) return r;
        return { ...r, sku: applyPattern(skuPattern, product.axes, r.combo) };
      }),
    );
  };

  const dupeSkus = useMemo(() => {
    const counts = new Map<string, number>();
    rows.forEach((r) => {
      const key = r.sku.trim().toLowerCase();
      if (!key) return;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    });
    return new Set([...counts].filter(([, n]) => n > 1).map(([k]) => k));
  }, [rows]);

  const toggleValue = (axisId: string, valueId: string) =>
    setSelection((prev) => {
      const next = { ...prev };
      const s = new Set(next[axisId] ?? []);
      if (s.has(valueId)) s.delete(valueId);
      else s.add(valueId);
      next[axisId] = s;
      return next;
    });

  const handleSave = async () => {
    if (!id || !product) return;
    try {
      setSaving(true);
      const combos = generateCombos(product.axes, selection);

      const toAdd = rows
        .filter((r) => r.included && !product.variants.some((v) => variantMatchesCombo(v, r.combo)))
        .map((r) => ({ axisValues: { values: r.combo.valueIds } }));
      if (toAdd.length > 0) {
        await addVariantsBatchMutation.mutateAsync({ productId: id, data: toAdd });
      }

      for (const variant of product.variants) {
        const stillIncluded = combos.some((c) => variantMatchesCombo(variant, c));
        if (!stillIncluded) {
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

  const singleCombo = product ? comboFromValues(product.axes, singleValues) : null;
  const singleExisting = singleCombo ? product?.variants.find((v) => variantMatchesCombo(v, singleCombo)) : undefined;
  const singleSkuPreview = singleCombo ? `${skuBase}-${comboSkuSuffix(product!.axes, singleCombo)}` : "";

  const handleCreateSingle = async () => {
    if (!id || !product || !singleCombo || singleExisting) return;
    try {
      setSaving(true);
      await addVariantsBatchMutation.mutateAsync({
        productId: id,
        data: [{ axisValues: { values: singleCombo.valueIds } }],
      });
      toast.success("Variant created");
    } catch (error) {
      toast.error("Failed to create variant");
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

  const combos = generateCombos(product.axes, selection);
  const findVariant = (row: Row) => product.variants.find((v) => variantMatchesCombo(v, row.combo));
  const sheetVariant = product.variants.find((v) => v.id === imagesVariantId) ?? null;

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
            {flow === "bulk" && (
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}><Save size={15} /> Save variants</button>
            )}
          </div>
        </div>

        <div className="cms-callout cms-callout-inline">
          <Info size={13} color="var(--text-secondary)" />
          Use bulk mode to generate all eligible combinations at once, or switch to single mode for one-off variants that need special handling.
        </div>

        {product.axes.length > 0 && (
          <div className="seg" style={{ marginBottom: 16 }}>
            <button className={`seg-btn${flow === "bulk" ? " on" : ""}`} onClick={() => setFlow("bulk")}>Generate all missing</button>
            <button className={`seg-btn${flow === "single" ? " on" : ""}`} onClick={() => setFlow("single")}>Add one variant</button>
          </div>
        )}

        {/* Options card */}
        {flow === "bulk" && (
        <>
        <div className="form-card" style={{ marginBottom: 16 }}>
          <div className="form-card-head">
            <SlidersHorizontal size={14} color="var(--orange)" />
            <h3 className="form-card-title">Variant options</h3>
            <span style={{ fontSize: 12, color: "var(--text-secondary)", marginLeft: "auto" }}>
              {combos.length} combination{combos.length !== 1 ? "s" : ""} will be generated
            </span>
          </div>
          <div className="form-card-body">
            {product.axes.length === 0 && (
              <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: 0 }}>
                This product has no variant options defined.
              </p>
            )}
            {product.axes.map((axis) => (
              <div key={axis.id} className="opt-row">
                <span className="opt-name-input" style={{ display: "inline-flex", alignItems: "center" }}>{axis.name}</span>
                <div style={{ flex: 1, display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
                  {axis.allowedValues.map((v) => {
                    const on = selection[axis.id]?.has(v.id) ?? false;
                    return (
                      <button
                        key={v.id}
                        className="v-chip"
                        style={{ opacity: on ? 1 : 0.45, cursor: "pointer" }}
                        title={on ? "Exclude from matrix" : "Include in matrix"}
                        onClick={() => toggleValue(axis.id, v.id)}
                      >
                        {v.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SKU pattern toolbar */}
        {rows.length > 0 && (
          <div className="form-card" style={{ marginBottom: 12, padding: 12 }}>
            <label style={{ display: "block", fontSize: 11, color: "var(--text-secondary)", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.04em" }}>
              SKU pattern <span style={{ textTransform: "none", letterSpacing: 0, fontWeight: 400, color: "var(--text-muted)" }}>— preview only, server assigns the real SKU</span>
            </label>
            <div className="sku-pattern-wrap">
              <input value={skuPattern} onChange={(e) => setSkuPattern(e.target.value)} />
              <button type="button" className="sku-regen-btn" onClick={regenerateSkus} title="Regenerate SKUs from pattern">
                <RefreshCw size={12} /> Regenerate
              </button>
            </div>
          </div>
        )}

        {/* Combinations table */}
        {rows.length > 0 ? (
          <div className="cms-table-wrap">
            <table className="cms-tbl">
              <thead>
                <tr>
                  <th style={{ width: 36 }}></th>
                  <th style={{ width: 56 }}>Image</th>
                  <th>Variant</th>
                  <th style={{ width: 190 }}>SKU</th>
                  <th style={{ width: 120 }}>Price</th>
                  <th style={{ width: 96 }}>Stock</th>
                  <th style={{ width: 90, textAlign: "center" }}>Available</th>
                  <th style={{ width: 56 }}></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const variant = findVariant(row);
                  const exists = !!variant;
                  const isDupe = !!row.sku.trim() && dupeSkus.has(row.sku.trim().toLowerCase());
                  const thumbUrl = coverImageUrl(variant?.images) ?? coverImageUrl(product.images);
                  return (
                    <tr key={row.id} style={exists ? { opacity: 0.6 } : undefined}>
                      <td>
                        <input
                          type="checkbox"
                          className="row-check"
                          checked={exists ? true : row.included}
                          disabled={exists}
                          onChange={(e) => updateRow(row.id, "included", e.target.checked)}
                          title={exists ? "Already exists" : row.included ? "Exclude from create" : "Include in create"}
                        />
                      </td>
                      <td>
                        <div style={{ width: 44, height: 44, borderRadius: "var(--r-sm)", border: "1px solid var(--border)", overflow: "hidden", flexShrink: 0 }}>
                          {thumbUrl ? (
                            <img src={thumbUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          ) : (
                            <ProductPlaceholder category={categoryName} />
                          )}
                        </div>
                      </td>
                      <td><span style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 13.5 }}>{row.combo.label}</span></td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <input className="tbl-input mono" value={row.sku} onChange={(e) => updateRow(row.id, "sku", e.target.value)} />
                          {isDupe && <span className="sku-dupe">duplicate</span>}
                        </div>
                      </td>
                      <td>
                        <div className="tbl-price-wrap">
                          <span className="tbl-price-pre">{currencySymbol(product.price.currency)}</span>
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
                      <td style={{ textAlign: "center" }}>
                        <button
                          className="btn-icon"
                          disabled={!variant}
                          title={variant ? "Manage variant images" : "Save variants first to manage images"}
                          onClick={() => variant && setImagesVariantId(variant.id)}
                        >
                          <ImageIcon size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="cms-table-wrap">
            <div className="cms-empty">
              <Layers size={28} color="var(--text-muted)" />
              <div className="cms-empty-title">No combinations yet</div>
              <div className="cms-empty-sub">Include at least one value per option above to generate variant rows</div>
            </div>
          </div>
        )}

        {rows.length > 0 && (() => {
          const newRows = rows.filter((r) => !findVariant(r));
          const selectedCount = newRows.filter((r) => r.included).length;
          return (
            <div className="sel-footer">
              <span>
                <strong style={{ color: "var(--text)" }}>{selectedCount} selected</strong>
                {newRows.length !== selectedCount && <> · {newRows.length - selectedCount} excluded</>}
                {rows.length > newRows.length && <> · {rows.length - newRows.length} already exist</>}
              </span>
            </div>
          );
        })()}

        {/* Footer */}
        <div className="form-footer" style={{ marginTop: 16 }}>
          <button className="btn btn-ghost" onClick={goBack}><ArrowLeft size={15} /> Back to product</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}><Save size={15} /> Save variants</button>
        </div>
        </>
        )}

        {/* ===================== Single-variant flow ===================== */}
        {flow === "single" && product.axes.length > 0 && (
          <div className="form-card" style={{ maxWidth: 520 }}>
            <div className="form-card-head">
              <Plus size={14} color="var(--orange)" />
              <h3 className="form-card-title">New variant</h3>
            </div>
            <div className="form-card-body">
              <p style={{ fontSize: 12, color: "var(--text-secondary)", margin: "-4px 0 4px" }}>
                Pick one value per option. Combinations already in use can't be created again.
              </p>

              {product.axes.map((axis) => (
                <div key={axis.id}>
                  <label style={{ display: "block", fontSize: 11, color: "var(--text-secondary)", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.04em" }}>
                    {axis.name}
                  </label>
                  <select
                    className="tbl-input"
                    value={singleValues[axis.id] ?? ""}
                    onChange={(e) => setSingleValues((prev) => ({ ...prev, [axis.id]: e.target.value }))}
                  >
                    {axis.allowedValues.map((v) => (
                      <option key={v.id} value={v.id}>{v.name}</option>
                    ))}
                  </select>
                </div>
              ))}

              <div>
                <label style={{ display: "block", fontSize: 11, color: "var(--text-secondary)", marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.04em" }}>
                  SKU <span style={{ textTransform: "none", letterSpacing: 0, color: "var(--text-muted)", fontWeight: 400 }}>— preview only</span>
                </label>
                <div style={{ padding: "8px 10px", border: "1px dashed var(--border)", borderRadius: "var(--r-sm)", background: "var(--bg)", fontFamily: "var(--font-mono)", fontSize: 12.5, color: "var(--text-secondary)" }}>
                  {singleSkuPreview || "—"}
                </div>
              </div>

              {singleExisting && (
                <p style={{ fontSize: 12, color: "var(--danger)", margin: 0 }}>
                  This combination already exists as {singleExisting.sku}.
                </p>
              )}

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 6 }}>
                <button className="btn btn-ghost" onClick={goBack}>Cancel</button>
                <button className="btn btn-primary" onClick={handleCreateSingle} disabled={saving || !singleCombo || !!singleExisting}>
                  <Plus size={15} /> Create variant
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <Sheet open={!!sheetVariant} onOpenChange={(open) => { if (!open) setImagesVariantId(null); }}>
        <SheetContent className="cms-scope">
          <SheetHeader>
            <SheetTitle>Variant images</SheetTitle>
          </SheetHeader>
          {sheetVariant && (
            <div style={{ marginTop: 16 }}>
              <MediaGallery
                images={sheetVariant.images}
                onUpload={async (files) => {
                  for (const file of files) {
                    await uploadVariantImageMutation.mutateAsync({ productId: id!, variantId: sheetVariant.id, file });
                  }
                }}
                onDelete={async (imageId) => {
                  await deleteVariantImageMutation.mutateAsync({ productId: id!, variantId: sheetVariant.id, imageId });
                }}
                onReorder={async (orderedImageIds) => {
                  await reorderVariantImagesMutation.mutateAsync({ productId: id!, variantId: sheetVariant.id, orderedImageIds });
                }}
                onUpdateAltText={async (imageId, altText) => {
                  await updateVariantAltTextMutation.mutateAsync({ productId: id!, variantId: sheetVariant.id, imageId, altText });
                }}
              />
            </div>
          )}
        </SheetContent>
      </Sheet>
    </AdminLayout>
  );
}
