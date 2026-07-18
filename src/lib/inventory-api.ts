import { client } from "@/lib/client";
import { authFetch } from "@/lib/http";
import type { components } from "@/lib/api-schema";

export type StockItemResponse = components["schemas"]["StockItemResponse"];
export type ReceiveStockRequest = components["schemas"]["ReceiveStockRequest"];
export type AdjustStockRequest = components["schemas"]["AdjustStockRequest"];
export type HoldResponse = components["schemas"]["HoldResponse"];
export type PlaceHoldRequest = components["schemas"]["PlaceHoldRequest"];
export type ProductStockSummaryResponse = components["schemas"]["ProductStockSummaryResponse"];
export type ProductStockDetailResponse = components["schemas"]["ProductStockDetailResponse"];
export type VariantStockResponse = components["schemas"]["VariantStockResponse"];
export type PageProductStockSummaryResponse = components["schemas"]["PageProductStockSummaryResponse"];

export async function getStockItem(variantId: string): Promise<StockItemResponse> {
  const { data, error } = await client.GET("/api/admin/inventory/stock/{variantId}", {
    params: { path: { variantId } },
  });
  if (error) throw new Error(`Stock fetch failed: ${JSON.stringify(error)}`);
  return data!;
}

export async function receiveStock(
  variantId: string,
  req: ReceiveStockRequest,
): Promise<StockItemResponse> {
  const { data, error } = await client.POST("/api/admin/inventory/stock/{variantId}/receipts", {
    params: { path: { variantId } },
    body: req,
  });
  if (error) throw new Error(`Receive stock failed: ${JSON.stringify(error)}`);
  return data!;
}

export async function adjustStock(
  variantId: string,
  req: AdjustStockRequest,
): Promise<StockItemResponse> {
  const { data, error } = await client.POST("/api/admin/inventory/stock/{variantId}/adjustments", {
    params: { path: { variantId } },
    body: req,
  });
  if (error) throw new Error(`Adjust stock failed: ${JSON.stringify(error)}`);
  return data!;
}

export async function placeHold(req: PlaceHoldRequest): Promise<HoldResponse> {
  const { data, error } = await client.POST("/api/store/inventory/holds", {
    body: req,
  });
  if (error) throw new Error(`Place hold failed: ${JSON.stringify(error)}`);
  return data!;
}

export async function getHold(holdId: string): Promise<HoldResponse> {
  const { data, error } = await client.GET("/api/store/inventory/holds/{holdId}", {
    params: { path: { holdId } },
  });
  if (error) throw new Error(`Get hold failed: ${JSON.stringify(error)}`);
  return data!;
}

// release/confirm not in OpenAPI spec — use raw fetch until backend exposes them
export async function releaseHold(holdId: string): Promise<HoldResponse> {
  const res = await authFetch(
    `${import.meta.env.VITE_API_BASE_URL}/api/store/inventory/holds/${holdId}/release`,
    { method: "POST" },
  );
  if (!res.ok) throw new Error(`Release hold failed: ${res.status}`);
  return res.status === 204 ? ({} as HoldResponse) : res.json();
}

export async function confirmHold(holdId: string): Promise<HoldResponse> {
  const res = await authFetch(
    `${import.meta.env.VITE_API_BASE_URL}/api/store/inventory/holds/${holdId}/confirm`,
    { method: "POST" },
  );
  if (!res.ok) throw new Error(`Confirm hold failed: ${res.status}`);
  return res.status === 204 ? ({} as HoldResponse) : res.json();
}

export async function listProductStock({
  search,
  lowStockOnly,
  page = 0,
  size = 100,
}: {
  search?: string;
  lowStockOnly?: boolean;
  page?: number;
  size?: number;
} = {}): Promise<PageProductStockSummaryResponse> {
  const { data, error } = await client.GET("/api/admin/inventory/stock/products", {
    params: {
      query: {
        search,
        lowStockOnly,
        pageable: { page, size },
      },
    },
    querySerializer(q) {
      const p = new URLSearchParams();
      if (q.search != null) p.set("search", String(q.search));
      if (q.lowStockOnly != null) p.set("lowStockOnly", String(q.lowStockOnly));
      const pg = (q.pageable as { page?: number; size?: number } | undefined);
      if (pg?.page != null) p.set("page", String(pg.page));
      if (pg?.size != null) p.set("size", String(pg.size));
      return p.toString();
    },
  });
  if (error) throw new Error(`List product stock failed: ${JSON.stringify(error)}`);
  return data!;
}

export async function getProductStock(productId: string): Promise<ProductStockDetailResponse> {
  const { data, error } = await client.GET("/api/admin/inventory/stock/products/{productId}", {
    params: { path: { productId } },
  });
  if (error) throw new Error(`Get product stock failed: ${JSON.stringify(error)}`);
  return data!;
}
