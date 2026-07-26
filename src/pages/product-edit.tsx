import React, { useState, useEffect, useRef, useMemo } from "react";
import { useLocation, useParams } from "wouter";
import { AdminLayout } from "@/components/layout";
import { statusKey } from "@/components/shared";
import { MediaGallery } from "@/components/media-gallery";
import {
  ArrowLeft,
  ArrowRight,
  Save,
  Eye,
  Package,
  Image as ImageIcon,
  Tag,
  Layers,
  ToggleRight,
  BarChart2,
  AlertTriangle,
  UploadCloud,
  Plus,
  X,
  Info,
  CircleCheck,
} from "lucide-react";
import { toast } from "sonner";
import { PRODUCT_EDIT_TEXTS } from "@/lib/text-constants";
import * as queries from "@/lib/queries";
import { currencySymbol } from "@/lib/utils";

type AxisValue = { name: string; code: string };
type VariantOption = { id: number; name: string; values: AxisValue[] };

const slugify = (str: string) =>
  str.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");

const STATUS_RADIO = [
  { val: "active", label: "Active", sub: "Visible and purchasable" },
  { val: "draft", label: "Draft", sub: "Hidden from store" },
  { val: "out_of_stock", label: "Out of stock", sub: "Visible but not purchasable" },
];

const CURRENCIES = ["GHS"];

export default function ProductEdit() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const isNew = !id || id === "new";

  const { data: product, isLoading } = queries.useProduct(isNew ? "" : id || "");
  const { data: categories = [] } = queries.useCategories();

  const createMutation = queries.useCreateProduct();
  const renameMutation = queries.useUpdateProductName();
  const priceMutation = queries.useUpdateProductPrice();
  const categoryMutation = queries.useAssignProductCategory();
  const uploadMutation = queries.useAddProductImages();
  const deleteImageMutation = queries.useDeleteProductImage();
  const reorderImagesMutation = queries.useReorderProductImages();
  const updateAltTextMutation = queries.useUpdateProductImageAltText();
  const publishMutation = queries.usePublishProduct();
  const unpublishMutation = queries.useUnpublishProduct();
  const archiveMutation = queries.useArchiveProduct();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [slug, setSlug] = useState("");
  const [price, setPrice] = useState("");
  const [cost, setCost] = useState("");
  const [currency, setCurrency] = useState("GHS");
  const [categoryId, setCategoryId] = useState("");
  const [status, setStatus] = useState("active");
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

  // New-product variant options — admin defines each axis (name + values).
  // Prices/stock are set later on the Variants page. Max 3 options.
  const [options, setOptions] = useState<VariantOption[]>([
    { id: 1, name: "Size", values: [
      { name: "XS", code: "XS" }, { name: "S", code: "S" }, { name: "M", code: "M" },
      { name: "L", code: "L" }, { name: "XL", code: "XL" },
    ]},
    { id: 2, name: "Color", values: [
      { name: "Black", code: "BLK" }, { name: "White", code: "WHT" }, { name: "Navy", code: "NVY" },
    ]},
  ]);
  const [newValInputs, setNewValInputs] = useState<Record<number, { name: string; code: string }>>({});
  const [addingVal, setAddingVal] = useState<Record<number, boolean>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const urls = selectedImages.map((f) => URL.createObjectURL(f));
    setPreviewUrls(urls);
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [selectedImages]);

  useEffect(() => {
    if (product) {
      setName(product.name);
      setDescription(product.description || "");
      setSlug(slugify(product.name));
      setPrice(product.price.amount.toString());
      setCurrency(product.price.currency || "GHS");
      setCategoryId(product.categoryId || "");
      setStatus(statusKey(product.status || "draft"));
    }
  }, [product]);

  // Edit-mode read-only axes derived from the product's real axes + variants.
  const editAxes = useMemo(
    () => (product?.axes ?? []).map((axis) => ({
      name: axis.name,
      values: [...new Set(
        (product?.variants ?? [])
          .map((v) => v.axisValues[axis.id]?.name)
          .filter((n): n is string => Boolean(n)),
      )],
    })),
    [product],
  );
  const activeOptions = options.filter((o) => o.values.length > 0);
  const newVariantCount = activeOptions.length
    ? activeOptions.reduce((n, o) => n * o.values.length, 1)
    : 0;
  const variantCount = isNew ? newVariantCount : product?.variants?.length ?? 0;

  const handleName = (val: string) => {
    setName(val);
    setSlug(slugify(val));
  };

  // ── Variant option editing (new product) ──
  const commitValue = (optId: number) => {
    const inp = newValInputs[optId] || { name: "", code: "" };
    const n = inp.name.trim();
    const c = inp.code.trim().toUpperCase();
    if (n && c) {
      setOptions((os) => os.map((o) =>
        o.id === optId && !o.values.some((v) => v.code === c)
          ? { ...o, values: [...o.values, { name: n, code: c }] }
          : o
      ));
    }
    setNewValInputs((m) => ({ ...m, [optId]: { name: "", code: "" } }));
    setAddingVal((m) => ({ ...m, [optId]: false }));
  };
  const removeValue = (optId: number, code: string) =>
    setOptions((os) => os.map((o) => (o.id === optId ? { ...o, values: o.values.filter((x) => x.code !== code) } : o)));
  const removeOption = (optId: number) => setOptions((os) => os.filter((o) => o.id !== optId));
  const addOption = () =>
    setOptions((os) => [...os, { id: os.reduce((m, o) => Math.max(m, o.id), 0) + 1, name: "Option", values: [] }]);
  const updateOptName = (optId: number, name: string) =>
    setOptions((os) => os.map((o) => (o.id === optId ? { ...o, name } : o)));

  const addFiles = (files: FileList | File[]) => {
    const arr = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (arr.length > 0) setSelectedImages((prev) => [...prev, ...arr]);
  };
  const onPickFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.currentTarget.files) addFiles(e.currentTarget.files);
    e.currentTarget.value = "";
  };
  const onDropFiles = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files.length > 0) addFiles(e.dataTransfer.files);
  };
  const removeSelectedImage = (idx: number) =>
    setSelectedImages((prev) => prev.filter((_, i) => i !== idx));
  const reorderSelectedImages = (from: number, to: number) =>
    setSelectedImages((prev) => {
      const next = [...prev];
      next.splice(to, 0, next.splice(from, 1)[0]);
      return next;
    });
  const handleThumbDragStart = (idx: number) => (e: React.DragEvent) => {
    e.dataTransfer.effectAllowed = "move";
    setDragIdx(idx);
  };
  const handleThumbDragOver = (idx: number) => (e: React.DragEvent) => {
    e.preventDefault();
    if (idx !== dragOverIdx) setDragOverIdx(idx);
  };
  const handleThumbDrop = (idx: number) => (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const from = dragIdx;
    setDragIdx(null);
    setDragOverIdx(null);
    if (from === null || from === idx) return;
    reorderSelectedImages(from, idx);
  };

  const applyStatus = async (pid: string, desired: string, current: string) => {
    if (desired === current) return;
    if (desired === "active") await publishMutation.mutateAsync(pid);
    else if (desired === "draft") await unpublishMutation.mutateAsync(pid);
    // "out_of_stock" has no dedicated backend action — left unchanged.
  };

  const validateDetails = () => {
    if (!name.trim()) {
      toast.error("Product name is required");
      return false;
    }
    const parsedPrice = parseFloat(price);
    if (!price || isNaN(parsedPrice) || parsedPrice <= 0) {
      toast.error("A valid price is required");
      return false;
    }
    if (isNew && options.every((o) => o.values.length === 0)) {
      toast.error("At least one variant option with values is required");
      return false;
    }
    return true;
  };

  const handleContinueToMedia = () => {
    if (validateDetails()) setStep(2);
  };

  const handleSave = async () => {
    if (!validateDetails()) return;
    if (isNew && selectedImages.length === 0) {
      toast.error("Please add at least one image");
      return;
    }

    try {
      setSaving(true);
      const priceDto = { amount: parseFloat(price), currency };

      if (isNew) {
        const axes = options
          .filter((o) => o.values.length > 0)
          .map((o, i) => ({ name: o.name, allowedValues: o.values, sortOrder: i }));
        const res = await createMutation.mutateAsync({
          data: { name, description: description || undefined, price: priceDto, axes },
          images: selectedImages,
        });
        const pid = res.id;
        if (categoryId) await categoryMutation.mutateAsync({ id: pid, categoryId });
        await applyStatus(pid, status, "draft");
        toast.success("Product created — set up variants");
        setLocation(`/admin/products/${pid}/variants`);
        return;
      }

      if (product) {
        const pid = product.id;
        await renameMutation.mutateAsync({ id: pid, name });
        await priceMutation.mutateAsync({ id: pid, price: priceDto });
        if (categoryId) await categoryMutation.mutateAsync({ id: pid, categoryId });
        await applyStatus(pid, status, statusKey(product.status || "draft"));
        toast.success(PRODUCT_EDIT_TEXTS.toasts.product_saved_successfully);
        setLocation("/admin/products");
      }
    } catch (error) {
      toast.error("Failed to save product");
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async () => {
    if (!product) return;
    try {
      await archiveMutation.mutateAsync(product.id);
      toast.success("Product archived");
      setLocation("/admin/products");
    } catch (error) {
      toast.error("Failed to archive product");
      console.error(error);
    }
  };

  const goBack = () => setLocation("/admin/products");

  if (!isNew && isLoading) {
    return (
      <AdminLayout title="Loading…">
        <div className="cms-scope cms-empty">Loading…</div>
      </AdminLayout>
    );
  }

  const productSku = product?.variants?.[0]?.sku ?? "—";

  return (
    <AdminLayout title={isNew ? PRODUCT_EDIT_TEXTS.page_titles.new_product : PRODUCT_EDIT_TEXTS.page_titles.edit_product}>
      <div className="cms-scope">
        <input ref={fileInputRef} type="file" accept="image/*" multiple hidden onChange={onPickFiles} />

        {/* Page header */}
        <div className="cms-page-head">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button className="btn-icon" onClick={goBack} style={{ flexShrink: 0 }} title="Back">
              <ArrowLeft size={16} />
            </button>
            <div>
              <h1 className="cms-page-title">{isNew ? "New product" : name || "Edit product"}</h1>
              <p className="cms-page-sub">
                {isNew ? "Create the core product first, then continue to media and variants." : `Editing · SKU ${productSku}`}
              </p>
            </div>
          </div>
          <div className="cms-page-actions">
            <button className="btn btn-ghost" onClick={goBack}>Discard</button>
            {!isNew && (
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                <Save size={15} />
                Save product
              </button>
            )}
          </div>
        </div>

        {isNew && (
          <div className="cms-callout cms-callout-inline">
            <Info size={13} color="var(--text-secondary)" />
            Keep the product name, price and category consistent before publishing so the catalogue stays easy to scan.
          </div>
        )}

        {isNew && (
          <div className="cms-stepper">
            <div className={`cms-step${step === 1 ? " active" : " past"}`}><span className="num">{step === 1 ? "1" : <CircleCheck size={13} />}</span><span>Details</span></div>
            <div className="cms-step-dash" />
            <div className={`cms-step${step === 2 ? " active" : ""}`}><span className="num">2</span><span>Media</span></div>
          </div>
        )}

        {(!isNew || step === 1) && (
        <div className="cms-form-grid">
          {/* ── Main column ── */}
          <div className="cms-form-col">
            {/* Product info */}
            <div className="form-card">
              <div className="form-card-head">
                <Package size={14} color="var(--orange)" />
                <h3 className="form-card-title">Product info</h3>
              </div>
              <div className="form-card-body">
                <div className="ff">
                  <label className="ff-label">Name <span className="ff-req">*</span></label>
                  <input className="ff-input" value={name} onChange={(e) => handleName(e.target.value)} placeholder="e.g. Classic White Tee" />
                </div>
                <div className="ff">
                  <label className="ff-label">Description</label>
                  <textarea className="ff-textarea" value={description} onChange={(e) => setDescription(e.target.value)} rows={4} placeholder="Fabric, fit, key details…" />
                </div>
                {!isNew && (
                  <div className="ff">
                    <label className="ff-label">URL slug</label>
                    <input className="ff-input mono" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="product-url-slug" />
                    <span className="ff-hint">yourbrand.com/products/<strong>{slug || "product-slug"}</strong></span>
                  </div>
                )}
              </div>
            </div>

            {/* Media (edit mode only — new products upload media in step 2) */}
            {!isNew && product && (
              <div className="form-card">
                <div className="form-card-head">
                  <ImageIcon size={14} color="var(--orange)" />
                  <h3 className="form-card-title">Media</h3>
                </div>
                <div className="form-card-body">
                  <MediaGallery
                    images={product.images}
                    onUpload={async (files) => { await uploadMutation.mutateAsync({ id: product.id, files }); }}
                    onDelete={async (imageId) => { await deleteImageMutation.mutateAsync({ id: product.id, imageId }); }}
                    onReorder={async (orderedImageIds) => { await reorderImagesMutation.mutateAsync({ id: product.id, orderedImageIds }); }}
                    onUpdateAltText={async (imageId, altText) => { await updateAltTextMutation.mutateAsync({ id: product.id, imageId, altText }); }}
                  />
                </div>
              </div>
            )}

            {/* Pricing */}
            <div className="form-card">
              <div className="form-card-head">
                <Tag size={14} color="var(--orange)" />
                <h3 className="form-card-title">Pricing</h3>
              </div>
              <div className="form-card-body">
                {isNew ? (
                  <div style={{ display: "flex", gap: 10 }}>
                    <div className="ff" style={{ maxWidth: 210 }}>
                      <label className="ff-label">Amount <span className="ff-req">*</span></label>
                      <div className="price-wrap">
                        <span className="price-prefix">{currencySymbol(currency)}</span>
                        <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0.00" min="0" step="0.01" />
                      </div>
                    </div>
                    <div className="ff" style={{ maxWidth: 120 }}>
                      <label className="ff-label">Currency</label>
                      <select className="ff-select" value={currency} onChange={(e) => setCurrency(e.target.value)}>
                        {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                  </div>
                ) : (
                  <>
                    <div style={{ display: "flex", gap: 10 }}>
                      <div className="ff" style={{ maxWidth: 210 }}>
                        <label className="ff-label">Price <span className="ff-req">*</span></label>
                        <div className="price-wrap">
                          <span className="price-prefix">{currencySymbol(currency)}</span>
                          <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0.00" min="0" step="0.01" />
                        </div>
                      </div>
                      <div className="ff" style={{ maxWidth: 120 }}>
                        <label className="ff-label">Currency</label>
                        <select className="ff-select" value={currency} onChange={(e) => setCurrency(e.target.value)}>
                          {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                    </div>
                    <div className="ff" style={{ maxWidth: 210 }}>
                      <label className="ff-label">Cost per item</label>
                      <div className="price-wrap">
                        <span className="price-prefix">{currencySymbol(currency)}</span>
                        <input type="number" value={cost} onChange={(e) => setCost(e.target.value)} placeholder="0.00" min="0" step="0.01" />
                      </div>
                      <span className="ff-hint">Internal only — not visible to customers</span>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Variants — define axes (new) */}
            {isNew && (
              <div className="form-card">
                <div className="form-card-head">
                  <Layers size={14} color="var(--orange)" />
                  <h3 className="form-card-title">Variants</h3>
                  <span style={{ fontSize: 12, color: "var(--text-secondary)", marginLeft: "auto" }}>
                    {variantCount} combination{variantCount !== 1 ? "s" : ""}
                  </span>
                </div>
                <div className="form-card-body">
                  <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: "0 0 4px", lineHeight: 1.5 }}>
                    Define the variant options for this product (e.g. Size, Color, Material). Name each option and add its values. You'll set prices and stock per combination on the next step.
                  </p>

                  {options.map((opt) => (
                    <div key={opt.id} className="opt-row">
                      <input
                        className="opt-name-input"
                        value={opt.name}
                        onChange={(e) => updateOptName(opt.id, e.target.value)}
                        placeholder="Option name"
                        title="Option name"
                      />
                      <div style={{ flex: 1, display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
                        {opt.values.map((v) => (
                          <span key={v.code} className="v-chip">
                            {v.name}<span style={{ opacity: 0.55, fontSize: 11, marginLeft: 3 }}>· {v.code}</span>
                            <button className="v-chip-x" onClick={() => removeValue(opt.id, v.code)}><X size={10} /></button>
                          </span>
                        ))}
                        {addingVal[opt.id] ? (
                          <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                            <input
                              className="ff-input"
                              style={{ width: 100, height: 30, padding: "0 8px", fontSize: 13 }}
                              value={newValInputs[opt.id]?.name || ""}
                              onChange={(e) => setNewValInputs((m) => ({ ...m, [opt.id]: { ...m[opt.id] ?? { name: "", code: "" }, name: e.target.value } }))}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") commitValue(opt.id);
                                if (e.key === "Escape") { setNewValInputs((m) => ({ ...m, [opt.id]: { name: "", code: "" } })); setAddingVal((m) => ({ ...m, [opt.id]: false })); }
                              }}
                              autoFocus
                              placeholder="Name…"
                            />
                            <input
                              className="ff-input"
                              style={{ width: 64, height: 30, padding: "0 8px", fontSize: 13 }}
                              value={newValInputs[opt.id]?.code || ""}
                              onChange={(e) => setNewValInputs((m) => ({ ...m, [opt.id]: { ...m[opt.id] ?? { name: "", code: "" }, code: e.target.value.toUpperCase() } }))}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") commitValue(opt.id);
                                if (e.key === "Escape") { setNewValInputs((m) => ({ ...m, [opt.id]: { name: "", code: "" } })); setAddingVal((m) => ({ ...m, [opt.id]: false })); }
                              }}
                              onBlur={() => commitValue(opt.id)}
                              placeholder="Code…"
                            />
                          </div>
                        ) : (
                          <button className="v-chip v-chip-add" onClick={() => setAddingVal((m) => ({ ...m, [opt.id]: true }))}>
                            <Plus size={11} /> Add value
                          </button>
                        )}
                      </div>
                      {options.length > 1 && (
                        <button className="btn-icon danger" onClick={() => removeOption(opt.id)} title="Remove option"><X size={13} /></button>
                      )}
                    </div>
                  ))}

                  {options.length < 3 && (
                    <button className="variants-add-opt" onClick={addOption}><Plus size={14} color="var(--orange)" /> Add option</button>
                  )}

                  <div style={{ display: "flex", alignItems: "center", gap: 7, background: "var(--bg)", borderRadius: "var(--r-sm)", padding: "9px 12px", fontSize: 13, color: "var(--text-secondary)" }}>
                    <Info size={13} color="var(--info)" />
                    <span><strong style={{ color: "var(--text)" }}>{variantCount} combination{variantCount !== 1 ? "s" : ""}</strong> — prices and stock are set on the next step</span>
                  </div>
                </div>
              </div>
            )}

            {/* Variants — read-only summary (edit) */}
            {!isNew && (
              <div className="form-card">
                <div className="form-card-head">
                  <Layers size={14} color="var(--orange)" />
                  <h3 className="form-card-title">Variants</h3>
                </div>
                <div className="form-card-body">
                  {editAxes.map((opt) => (
                    <div key={opt.name} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", width: 40, flexShrink: 0 }}>{opt.name}</span>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                        {opt.values.length === 0 ? (
                          <span style={{ fontSize: 12.5, color: "var(--text-muted)" }}>—</span>
                        ) : opt.values.map((v) => (
                          <span key={v} className="v-chip" style={{ cursor: "default" }}>{v}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 12, borderTop: "1px solid var(--border-soft)" }}>
                    <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                      <strong style={{ color: "var(--text)" }}>{variantCount}</strong> variant combination{variantCount !== 1 ? "s" : ""}
                    </span>
                    <button className="btn btn-ghost btn-sm" onClick={() => setLocation(`/admin/products/${id}/variants`)}>
                      Manage variants <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Footer actions */}
            {isNew ? (
              <div className="form-footer">
                <span className="ff-hint">Nothing is saved until you add images and submit</span>
                <button className="btn btn-primary" onClick={handleContinueToMedia}>
                  Continue to media <ArrowRight size={15} />
                </button>
              </div>
            ) : (
              <div className="form-footer">
                <button className="btn btn-ghost" onClick={goBack}><ArrowLeft size={15} /> Back to products</button>
                <div style={{ display: "flex", gap: 8 }}>
                  <button className="btn btn-ghost" onClick={() => toast("Preview coming soon")}><Eye size={15} /> Preview</button>
                  <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                    <Save size={15} />
                    Save product
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ── Sidebar column ── */}
          <div className="cms-form-col">
            {/* Status */}
            <div className="form-card">
              <div className="form-card-head">
                <ToggleRight size={14} color="var(--orange)" />
                <h3 className="form-card-title">Status</h3>
              </div>
              <div className="form-card-body">
                <div className="status-opts">
                  {(isNew ? STATUS_RADIO.filter((o) => o.val !== "out_of_stock") : STATUS_RADIO).map((opt) => (
                    <label key={opt.val} className={`status-opt${status === opt.val ? " sel" : ""}`}>
                      <input type="radio" name="status" value={opt.val} checked={status === opt.val} onChange={() => setStatus(opt.val)} />
                      <div>
                        <div className="status-opt-label">{opt.label}</div>
                        <div className="status-opt-sub">{opt.sub}</div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Category */}
            <div className="form-card">
              <div className="form-card-head">
                <Layers size={14} color="var(--orange)" />
                <h3 className="form-card-title">Category</h3>
              </div>
              <div className="form-card-body">
                <div className="ff">
                  <label className="ff-label">Assign to category</label>
                  <select className="ff-select" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                    <option value="">Select category…</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* Summary (edit only) */}
            {!isNew && product && (
              <div className="form-card">
                <div className="form-card-head">
                  <BarChart2 size={14} color="var(--orange)" />
                  <h3 className="form-card-title">Summary</h3>
                </div>
                <div className="form-card-body">
                  <div className="summary-row">
                    <span style={{ color: "var(--text-secondary)" }}>SKU</span>
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, fontWeight: 600 }}>{productSku}</span>
                  </div>
                  <div className="summary-row">
                    <span style={{ color: "var(--text-secondary)" }}>Variants</span>
                    <span style={{ fontWeight: 600, fontSize: 13.5 }}>{variantCount}</span>
                  </div>
                  <div className="summary-row">
                    <span style={{ color: "var(--text-secondary)" }}>Images</span>
                    <span style={{ fontWeight: 600, fontSize: 13.5 }}>{product.images.length}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Danger zone (edit only) */}
            {!isNew && (
              <div className="form-card danger-card">
                <div className="form-card-head">
                  <AlertTriangle size={14} color="var(--danger)" />
                  <h3 className="form-card-title" style={{ color: "var(--danger)" }}>Danger zone</h3>
                </div>
                <div className="form-card-body" style={{ gap: 8 }}>
                  <button className="btn btn-danger btn-sm" style={{ width: "100%" }} onClick={handleArchive}>Archive product</button>
                  <div className="ff-hint" style={{ textAlign: "center" }}>Archived products are hidden from the store and customers.</div>
                </div>
              </div>
            )}
          </div>
        </div>
        )}

        {isNew && step === 2 && (
          <div className="cms-form-col">
            <div className="form-card">
              <div className="form-card-head">
                <ImageIcon size={14} color="var(--orange)" />
                <h3 className="form-card-title">Product images <span className="ff-req">*</span></h3>
              </div>
              <div className="form-card-body">
                <div
                  className="img-zone"
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={onDropFiles}
                >
                  <UploadCloud size={26} color="var(--text-muted)" />
                  <div className="img-zone-text">
                    Drag images here, or <span style={{ color: "var(--orange)", fontWeight: 600 }}>click to upload</span>
                  </div>
                  <div className="img-zone-subtext">PNG, JPG, WebP · max 10 MB per file</div>
                </div>

                <div className="media-step-status">
                  {selectedImages.length > 0 && <CircleCheck size={13} color="var(--orange)" />}
                  {selectedImages.length} image{selectedImages.length !== 1 ? "s" : ""} added · at least one is required
                </div>

                {selectedImages.length > 0 && (
                  <div className="media-gallery-thumbs">
                    {selectedImages.map((_, i) => (
                      <div
                        key={i}
                        className={`media-thumb${dragIdx === i ? " dragging" : ""}${dragOverIdx === i && dragIdx !== null && dragIdx !== i ? " dragover" : ""}`}
                        draggable
                        onDragStart={handleThumbDragStart(i)}
                        onDragOver={handleThumbDragOver(i)}
                        onDragLeave={() => setDragOverIdx((cur) => (cur === i ? null : cur))}
                        onDrop={handleThumbDrop(i)}
                        onDragEnd={() => { setDragIdx(null); setDragOverIdx(null); }}
                      >
                        {previewUrls[i] && (
                          <img src={previewUrls[i]} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        )}
                        {i === 0 && <span className="media-thumb-cover-badge">Cover</span>}
                        <div className="media-thumb-controls">
                          <button
                            type="button"
                            className="media-thumb-btn"
                            title="Remove image"
                            onClick={(e) => { e.stopPropagation(); removeSelectedImage(i); }}
                          >
                            <X size={12} />
                          </button>
                        </div>
                      </div>
                    ))}
                    <div className="img-thumb-add" onClick={() => fileInputRef.current?.click()}>
                      <Plus size={16} color="var(--text-muted)" />
                    </div>
                  </div>
                )}

                <div className="cms-callout">
                  <Info size={13} color="var(--text-secondary)" />
                  Per-variant images can be assigned after the product is created
                </div>
              </div>
            </div>

            <div className="form-footer">
              <button className="btn btn-ghost" onClick={() => setStep(1)}><ArrowLeft size={15} /> Back to details</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                <Save size={15} />
                {status === "active" ? "Publish product" : "Save as draft"}
              </button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
