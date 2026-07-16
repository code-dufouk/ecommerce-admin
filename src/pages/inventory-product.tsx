import { useParams, useLocation } from "wouter";
import { AdminLayout } from "@/components/layout";
import * as queries from "@/lib/queries";

export default function InventoryProduct() {
  const { productId } = useParams<{ productId: string }>();
  const [, navigate] = useLocation();
  const { data, isLoading, isError } = queries.useProductStockDetail(productId ?? "");

  if (isError) {
    return (
      <AdminLayout title="Product Stock">
        <div className="cms-scope">
          <div className="cms-page-head">
            <div>
              <a href="/admin/inventory" style={{ color: "var(--text-secondary)", fontSize: 13 }}>
                ← Inventory
              </a>
              <h1 className="cms-page-title">Product not found</h1>
            </div>
          </div>
        </div>
      </AdminLayout>
    );
  }

  const variants = data?.variants ?? [];

  return (
    <AdminLayout title={data?.name ? `${data.name} — Stock` : "Product Stock"}>
      <div className="cms-scope">
        <div className="cms-page-head">
          <div>
            <a href="/admin/inventory" style={{ color: "var(--text-secondary)", fontSize: 13 }}>
              ← Inventory
            </a>
            <h1 className="cms-page-title">{data?.name ?? "Product Stock"}</h1>
          </div>
        </div>

        {isLoading && (
          <p style={{ color: "var(--text-secondary)", fontSize: 13 }}>Loading…</p>
        )}

        {!isLoading && (
          <div className="cms-table-wrap">
            <table className="cms-tbl">
              <thead>
                <tr>
                  <th>Variant</th>
                  <th>SKU</th>
                  <th>Available</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {variants.map((v) => (
                  <tr
                    key={v.variantId}
                    style={{ cursor: "pointer" }}
                    onClick={() => navigate(`/admin/inventory/variant/${v.variantId}`, { state: { productName: data?.name ?? "", variantLabel: Object.values(v.attributes ?? {}).join(" · ") || "—", productId: productId ?? "" } })}
                  >
                    <td>
                      <span className="cms-prod-name">
                        {Object.values(v.attributes ?? {}).join(" · ") || "—"}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: 12 }}>
                        {v.sku || "—"}
                      </span>
                    </td>
                    <td>{v.available ?? "—"}</td>
                    <td>
                      {v.lowStock && (
                        <span className="pill pill-out_of_stock">Low stock</span>
                      )}
                    </td>
                  </tr>
                ))}
                {variants.length === 0 && (
                  <tr>
                    <td colSpan={4}>
                      <div className="cms-empty">
                        <p>No variants found for this product</p>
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
