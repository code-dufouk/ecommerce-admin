import React, { useState, useMemo } from "react";
import { AdminLayout } from "@/components/layout";
import { CmsConfirmDialog } from "@/components/shared";
import { Search, X, Plus, Pencil, Trash2, Check, Layers } from "lucide-react";
import { toast } from "sonner";
import { CATEGORY_TEXTS } from "@/lib/text-constants";
import * as queries from "@/lib/queries";

const slugify = (s: string) => s.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");

type Row = queries.Category & { count: number };

export default function Categories() {
  const { data: categories = [] } = queries.useCategories();
  const { data: products = [] } = queries.useProducts();
  const createMutation = queries.useCreateCategory();
  const renameMutation = queries.useRenameCategory();
  const deleteMutation = queries.useDeleteCategory();

  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  // Product count per category (API category carries no count).
  const countByCat = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of products) m.set(p.categoryId, (m.get(p.categoryId) ?? 0) + 1);
    return m;
  }, [products]);

  const rows: Row[] = useMemo(
    () => categories.map((c) => ({ ...c, count: countByCat.get(c.id) ?? 0 })),
    [categories, countByCat],
  );

  const filtered = rows.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));
  const displayed: Row[] =
    editingId === "new"
      ? [{ id: "new", name: editName, slug: "", count: 0 }, ...filtered]
      : filtered;

  const totalProducts = rows.reduce((s, c) => s + c.count, 0);
  const largest = [...rows].sort((a, b) => b.count - a.count)[0];
  const avg = rows.length ? Math.round(totalProducts / rows.length) : 0;

  const startNew = () => {
    if (editingId === "new") return;
    setEditingId("new");
    setEditName("");
  };
  const startEdit = (cat: Row) => {
    setEditingId(cat.id);
    setEditName(cat.name);
  };
  const handleCancel = () => setEditingId(null);

  const handleSave = async () => {
    const trimmed = editName.trim();
    if (!trimmed) {
      handleCancel();
      return;
    }
    try {
      if (editingId === "new") {
        await createMutation.mutateAsync({ name: trimmed });
        toast.success(CATEGORY_TEXTS.toasts.category_created);
      } else if (editingId) {
        await renameMutation.mutateAsync({ id: editingId, name: trimmed });
        toast.success(CATEGORY_TEXTS.toasts.category_updated);
      }
    } catch (error) {
      toast.error("Failed to save category");
      console.error(error);
    }
    setEditingId(null);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteMutation.mutateAsync(deleteId);
      toast.success(CATEGORY_TEXTS.toasts.category_deleted);
    } catch (error) {
      toast.error("Failed to delete category");
      console.error(error);
    }
    setDeleteId(null);
  };

  const deleteName = rows.find((c) => c.id === deleteId)?.name ?? "";

  return (
    <AdminLayout title={CATEGORY_TEXTS.page_title}>
      <div className="cms-scope">
        {/* Header */}
        <div className="cms-page-head">
          <div>
            <h1 className="cms-page-title">Categories</h1>
            <p className="cms-page-sub">Organise your product catalogue into collections</p>
          </div>
          <button className="btn btn-primary" onClick={startNew}><Plus size={15} /> New category</button>
        </div>

        {/* Stats strip */}
        <div className="stats-strip">
          <div className="stats-strip-item">
            <div className="stats-strip-label">Categories</div>
            <div className="stats-strip-val">{rows.length}</div>
          </div>
          <div className="stats-strip-item">
            <div className="stats-strip-label">Total products</div>
            <div className="stats-strip-val">{totalProducts}</div>
          </div>
          <div className="stats-strip-item">
            <div className="stats-strip-label">Largest category</div>
            <div className="stats-strip-val" style={{ fontSize: 15, paddingTop: 2 }}>{largest?.name || "—"}</div>
            {largest && <div className="stats-strip-sub" style={{ color: "var(--text-secondary)" }}>{largest.count} products</div>}
          </div>
          <div className="stats-strip-item">
            <div className="stats-strip-label">Avg. per category</div>
            <div className="stats-strip-val">{avg}</div>
          </div>
        </div>

        {/* Filter bar */}
        <div className="cms-filterbar">
          <div className="cms-search">
            <Search size={14} color="var(--text-muted)" />
            <input placeholder="Search categories…" value={search} onChange={(e) => setSearch(e.target.value)} />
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
          <span className="cms-filter-count">{filtered.length} categories</span>
        </div>

        {/* Table */}
        <div className="cat-wrap">
          <table className="cms-tbl">
            <thead>
              <tr>
                <th style={{ width: "38%" }}>Name</th>
                <th style={{ width: "34%" }}>Slug</th>
                <th style={{ width: "16%" }}>Products</th>
                <th style={{ width: "12%" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {displayed.length === 0 ? (
                <tr>
                  <td colSpan={4}>
                    <div className="cms-empty">
                      <Layers size={28} color="var(--text-muted)" />
                      <div className="cms-empty-title">No categories found</div>
                      <div className="cms-empty-sub">Try a different search term</div>
                    </div>
                  </td>
                </tr>
              ) : (
                displayed.map((cat) => {
                  const isEditing = editingId === cat.id;
                  return (
                    <tr key={cat.id} style={{ background: isEditing ? "var(--surface-alt)" : undefined }}>
                      {/* Name */}
                      <td>
                        {isEditing ? (
                          <input
                            className="cms-inline-input"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") handleSave();
                              if (e.key === "Escape") handleCancel();
                            }}
                            autoFocus
                            placeholder="Category name…"
                          />
                        ) : (
                          <span style={{ fontWeight: 600, fontSize: 13.5 }}>{cat.name}</span>
                        )}
                      </td>
                      {/* Slug (server-generated; preview while editing) */}
                      <td>
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--text-secondary)" }}>
                          {isEditing ? (
                            editName ? slugify(editName) : <em style={{ fontFamily: "var(--font-body)", opacity: 0.5 }}>auto-generated</em>
                          ) : (
                            cat.slug || "—"
                          )}
                        </span>
                      </td>
                      {/* Product count */}
                      <td>
                        {cat.id !== "new" && (
                          <span style={{ background: "var(--info-bg)", color: "var(--info)", fontSize: 12, fontWeight: 600, padding: "2px 9px", borderRadius: "var(--r-pill)" }}>
                            {cat.count}
                          </span>
                        )}
                      </td>
                      {/* Actions */}
                      <td>
                        {isEditing ? (
                          <div style={{ display: "flex", gap: 4 }}>
                            <button className="icon-btn s" onClick={handleSave} title="Save"><Check size={14} /></button>
                            <button className="icon-btn d" onClick={handleCancel} title="Cancel"><X size={14} /></button>
                          </div>
                        ) : (
                          <div style={{ display: "flex", gap: 4 }}>
                            <button className="icon-btn" onClick={() => startEdit(cat)} title="Edit"><Pencil size={14} /></button>
                            <button className="icon-btn d" onClick={() => setDeleteId(cat.id)} title="Delete"><Trash2 size={14} /></button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {deleteId && (
        <CmsConfirmDialog
          title="Delete category?"
          message={`Products assigned to "${deleteName}" will become uncategorised.`}
          confirmLabel="Delete"
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </AdminLayout>
  );
}
