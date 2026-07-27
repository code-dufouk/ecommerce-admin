import React, { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { AdminLayout } from "@/components/layout";
import {
  StatusPill,
  ProductPlaceholder,
  CmsConfirmDialog,
  statusKey,
} from "@/components/shared";
import {
  Search,
  X,
  List,
  LayoutGrid,
  Pencil,
  Trash2,
  Plus,
  Download,
  Inbox,
} from "lucide-react";
import { toast } from "sonner";
import { PRODUCT_TEXTS } from "@/lib/text-constants";
import * as queries from "@/lib/queries";
import { coverImageUrl } from "@/lib/utils";

type ViewMode = "table" | "card";

function money(amount: number) {
  return `$${amount.toFixed(2)}`;
}

export default function Products() {
  const { data: products = [] } = queries.useProducts();
  const { data: categories = [] } = queries.useCategories();
  const archiveMutation = queries.useArchiveProduct();
  const [, setLocation] = useLocation();

  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priceFilter, setPriceFilter] = useState("all");
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Resolve categoryId → name for chips, placeholders and the filter dropdown.
  const catNameById = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories],
  );
  const categoryName = (p: queries.Product) => catNameById.get(p.categoryId) ?? "Uncategorized";

  const filtered = products.filter((p) => {
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (catFilter !== "all" && categoryName(p) !== catFilter) return false;
    if (statusFilter !== "all" && statusKey(p.status) !== statusFilter) return false;
    const price = p.price?.amount ?? 0;
    if (priceFilter === "under50" && price >= 50) return false;
    if (priceFilter === "50to100" && (price < 50 || price > 100)) return false;
    if (priceFilter === "over100" && price <= 100) return false;
    return true;
  });

  const active = products.filter((p) => statusKey(p.status) === "active").length;
  const draft = products.filter((p) => statusKey(p.status) === "draft").length;
  const oos = products.filter((p) => statusKey(p.status) === "out_of_stock").length;

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await archiveMutation.mutateAsync(deleteId);
      toast.success(PRODUCT_TEXTS.toasts.product_deleted);
    } catch (error) {
      toast.error("Failed to archive product");
      console.error(error);
    }
    setDeleteId(null);
  };

  const exportCsv = () => {
    const header = ["Name", "Category", "Price", "Status", "Variants"];
    const rows = filtered.map((p) => [
      p.name,
      categoryName(p),
      money(p.price?.amount ?? 0),
      p.status,
      String(p.variants?.length ?? 0),
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "products.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const sizesLabel = (p: queries.Product) => {
    const sizeAxis = p.axes?.find((a) => /size/i.test(a.name));
    const n = sizeAxis
      ? new Set(
          (p.variants ?? [])
            .map((v) => v.axisValues.find((av) => av.axisId === sizeAxis.id)?.axisValueId)
            .filter(Boolean),
        ).size
      : 0;
    return `${n} ${n === 1 ? "size" : "sizes"}`;
  };

  const deleteName = products.find((p) => p.id === deleteId)?.name ?? "";

  const emptyBlock = (
    <div className="cms-empty">
      <Inbox size={30} color="var(--text-muted)" />
      <div className="cms-empty-title">No products match your filters</div>
      <div className="cms-empty-sub">Try clearing a filter or creating a new product to expand the catalogue.</div>
    </div>
  );

  return (
    <AdminLayout title={PRODUCT_TEXTS.page_title}>
      <div className="cms-scope">
        {/* Header */}
        <div className="cms-page-head">
          <div>
            <h1 className="cms-page-title">Products</h1>
            <p className="cms-page-sub">Manage your apparel catalogue · {products.length} items · {filtered.length} visible in the current view</p>
          </div>
          <div className="cms-page-actions">
            <button className="btn btn-ghost btn-sm" onClick={exportCsv}>
              <Download size={14} />
              Export CSV
            </button>
            <button className="btn btn-primary" onClick={() => setLocation("/admin/products/new")}>
              <Plus size={15} />
              New product
            </button>
          </div>
        </div>

        {/* Stats strip */}
        <div className="stats-strip">
          <div className="stats-strip-item">
            <div className="stats-strip-label">Total products</div>
            <div className="stats-strip-val">{products.length}</div>
          </div>
          <div className="stats-strip-item">
            <div className="stats-strip-label">Active</div>
            <div className="stats-strip-val">{active}</div>
            <div className="stats-strip-sub" style={{ color: "var(--success)" }}>Live in store</div>
          </div>
          <div className="stats-strip-item">
            <div className="stats-strip-label">Drafts</div>
            <div className="stats-strip-val">{draft}</div>
            <div className="stats-strip-sub" style={{ color: "var(--text-secondary)" }}>Not published</div>
          </div>
          <div className="stats-strip-item">
            <div className="stats-strip-label">Out of stock</div>
            <div className="stats-strip-val">{oos}</div>
            <div className="stats-strip-sub" style={{ color: "var(--danger)" }}>Needs restock</div>
          </div>
          <div className="stats-strip-item">
            <div className="stats-strip-label">Categories</div>
            <div className="stats-strip-val">{categories.length}</div>
          </div>
        </div>

        {/* Filter bar */}
        <div className="cms-filterbar">
          <div className="cms-search">
            <Search size={14} color="var(--text-muted)" />
            <input
              placeholder="Search by name…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                style={{ background: "none", border: "none", color: "var(--text-muted)", padding: 0, display: "flex", cursor: "pointer" }}
                aria-label="Clear search"
              >
                <X size={13} />
              </button>
            )}
          </div>

          <select className="cms-fselect" value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </select>

          <select className="cms-fselect" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="out_of_stock">Out of stock</option>
          </select>

          <select className="cms-fselect" value={priceFilter} onChange={(e) => setPriceFilter(e.target.value)}>
            <option value="all">All prices</option>
            <option value="under50">Under $50</option>
            <option value="50to100">$50 – $100</option>
            <option value="over100">Over $100</option>
          </select>

          <span className="cms-filter-count">
            {filtered.length !== products.length
              ? `${filtered.length} of ${products.length}`
              : `${products.length} products`}
          </span>

          <div className="view-toggle">
            <button
              className={`view-toggle-btn${viewMode === "table" ? " on" : ""}`}
              onClick={() => setViewMode("table")}
              title="Table view"
            >
              <List size={14} />
            </button>
            <button
              className={`view-toggle-btn${viewMode === "card" ? " on" : ""}`}
              onClick={() => setViewMode("card")}
              title="Card view"
            >
              <LayoutGrid size={14} />
            </button>
          </div>
        </div>

        {/* TABLE VIEW */}
        {viewMode === "table" && (
          <div className="cms-table-wrap">
            <table className="cms-tbl">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Variants</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={7}>{emptyBlock}</td></tr>
                ) : (
                  filtered.map((p) => {
                    const cat = categoryName(p);
                    const thumbUrl = coverImageUrl(p.images);
                    return (
                      <tr key={p.id}>
                        <td>
                          <div className="cms-prod-img">
                            {thumbUrl ? (
                              <img src={thumbUrl} alt={p.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                            ) : (
                              <ProductPlaceholder category={cat} />
                            )}
                          </div>
                        </td>
                        <td>
                          <div className="cms-prod-name">{p.name}</div>
                          <div className="cms-prod-sku">{p.variants?.[0]?.sku ?? "—"}</div>
                        </td>
                        <td><span className="cms-cat-chip">{cat}</span></td>
                        <td style={{ color: "var(--text-secondary)", fontSize: 13 }}>{sizesLabel(p)}</td>
                        <td><span className="cms-price">{money(p.price?.amount ?? 0)}</span></td>
                        <td><StatusPill status={p.status} /></td>
                        <td>
                          <div className="cms-row-actions">
                            <button className="btn-icon" onClick={() => setLocation(`/admin/products/${p.id}/edit`)} title="Edit product">
                              <Pencil size={14} />
                            </button>
                            <button className="btn-icon danger" onClick={() => setDeleteId(p.id)} title="Archive product">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* CARD GRID VIEW */}
        {viewMode === "card" && (
          <div className="cms-grid-wrap">
            {filtered.length === 0 ? (
              emptyBlock
            ) : (
              <div className="cms-grid">
                {filtered.map((p) => {
                  const cat = categoryName(p);
                  const thumbUrl = coverImageUrl(p.images);
                  return (
                    <div key={p.id} className="cms-prod-card" onClick={() => setLocation(`/admin/products/${p.id}/edit`)}>
                      <div className="cms-prod-card-img">
                        {thumbUrl ? (
                          <img src={thumbUrl} alt={p.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        ) : (
                          <ProductPlaceholder category={cat} large />
                        )}
                        <div className="cms-card-status"><StatusPill status={p.status} /></div>
                        <div className="cms-card-overlay" onClick={(e) => e.stopPropagation()}>
                          <button className="cms-card-btn" onClick={() => setLocation(`/admin/products/${p.id}/edit`)} title="Edit">
                            <Pencil size={16} />
                          </button>
                          <button className="cms-card-btn danger" onClick={() => setDeleteId(p.id)} title="Archive">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                      <div className="cms-prod-card-body">
                        <div className="cms-card-name">{p.name}</div>
                        <div className="cms-card-foot">
                          <span className="cms-cat-chip">{cat}</span>
                          <span className="cms-card-price">{money(p.price?.amount ?? 0)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div className="cms-add-card" onClick={() => setLocation("/admin/products/new")}>
                  <Plus size={22} />
                  <span>Add product</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {deleteId && (
        <CmsConfirmDialog
          title="Archive product?"
          message={`"${deleteName}" will be removed from your store and hidden from customers.`}
          confirmLabel="Archive"
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </AdminLayout>
  );
}
