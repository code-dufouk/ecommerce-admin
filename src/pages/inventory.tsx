import { useState } from "react";
import { useLocation } from "wouter";
import { AdminLayout } from "@/components/layout";
import * as queries from "@/lib/queries";

export default function Inventory() {
  const [search, setSearch] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [, navigate] = useLocation();

  const { data, isLoading } = queries.useProductStockList({
    search: search || undefined,
    lowStockOnly: lowStockOnly || undefined,
  });

  const products = data?.content ?? [];
  const totalVariants = products.reduce((s, p) => s + (p.variantCount ?? 0), 0);
  const lowStockCount = products.filter((p) => p.hasLowStock).length;

  return (
    <AdminLayout title="Inventory">
      <div className="cms-scope">
        <div className="cms-page-head">
          <div>
            <h1 className="cms-page-title">Inventory</h1>
            <p className="cms-page-sub">Stock levels by product</p>
          </div>
        </div>

        <div className="stats-strip">
          <div className="stats-strip-item">
            <span className="stats-strip-val">{data?.totalElements ?? products.length}</span>
            <span className="stats-strip-label">Products</span>
          </div>
          <div className="stats-strip-item">
            <span className="stats-strip-val">{totalVariants}</span>
            <span className="stats-strip-label">Variants</span>
          </div>
          <div className="stats-strip-item">
            <span
              className="stats-strip-val"
              style={lowStockCount > 0 ? { color: "var(--danger)" } : undefined}
            >
              {lowStockCount}
            </span>
            <span className="stats-strip-label">Low Stock</span>
          </div>
        </div>

        <div className="cms-filterbar">
          <div className="cms-search">
            <input
              placeholder="Search products…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="cms-fselect"
            value={String(lowStockOnly)}
            onChange={(e) => setLowStockOnly(e.target.value === "true")}
          >
            <option value="false">All stock</option>
            <option value="true">Low stock only</option>
          </select>
          <span className="cms-filter-count">
            {products.length} product{products.length !== 1 ? "s" : ""}
          </span>
        </div>

        {isLoading && (
          <p style={{ color: "var(--text-secondary)", fontSize: 13 }}>Loading…</p>
        )}

        {!isLoading && (
          <div className="cms-table-wrap">
            <table className="cms-tbl">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Variants</th>
                  <th>Available</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr
                    key={p.productId}
                    onClick={() => navigate(`/admin/inventory/product/${p.productId}`)}
                    style={{ cursor: "pointer" }}
                  >
                    <td>
                      <span className="cms-prod-name">{p.name}</span>
                    </td>
                    <td>{p.variantCount}</td>
                    <td>{p.totalAvailable}</td>
                    <td>
                      {p.hasLowStock && (
                        <span className="pill pill-out_of_stock">Low stock</span>
                      )}
                    </td>
                  </tr>
                ))}
                {products.length === 0 && (
                  <tr>
                    <td colSpan={4}>
                      <div className="cms-empty">
                        <p>No products found</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
