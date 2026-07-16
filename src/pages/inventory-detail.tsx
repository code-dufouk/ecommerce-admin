import { useState } from "react";
import { useParams } from "wouter";
import { useHistoryState } from "wouter/use-browser-location";
import { AdminLayout } from "@/components/layout";
import { StockLevels } from "@/components/inventory/stock-levels";
import { ReceiveForm } from "@/components/inventory/receive-form";
import { AdjustForm } from "@/components/inventory/adjust-form";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import * as queries from "@/lib/queries";

interface InventoryDetailNavState {
  productName: string;
  variantLabel: string;
  productId: string;
}

export default function InventoryDetail() {
  const { variantId } = useParams<{ variantId: string }>();
  const navState = useHistoryState<InventoryDetailNavState | undefined>();

  const { data: stockData, isLoading, isError } = queries.useStockItem(variantId ?? "");

  const [receiveOpen, setReceiveOpen] = useState(false);
  const [adjustOpen, setAdjustOpen] = useState(false);

  const backHref = navState?.productId ? `/admin/inventory/product/${navState.productId}` : "/admin/inventory";
  const backLabel = `← ${navState?.productName ?? "Inventory"}`;
  const pageTitle = navState ? `${navState.productName} / ${navState.variantLabel}` : "Stock Detail";

  return (
    <AdminLayout title={navState ? `${navState.productName} / ${navState.variantLabel}` : "Inventory Detail"}>
      <div className="cms-scope">
        <div className="cms-page-head">
          <div>
            <a href={backHref} style={{ color: "var(--text-secondary)", fontSize: 13 }}>
              {backLabel}
            </a>
            <h1 className="cms-page-title">{pageTitle}</h1>
            {variantId && (
              <p className="cms-page-sub" style={{ fontFamily: "var(--font-mono)", fontSize: 11 }}>
                {variantId}
              </p>
            )}
          </div>
        </div>

        {isLoading && <p style={{ color: "var(--text-secondary)", fontSize: 13 }}>Loading…</p>}
        {isError && (
          <p style={{ color: "var(--danger)", fontSize: 13 }}>
            Failed to load stock levels.
          </p>
        )}
        {stockData && (
          <StockLevels
            onHand={stockData.onHand ?? 0}
            held={stockData.held ?? 0}
            available={stockData.available ?? 0}
            lowStock={(stockData.available ?? 0) <= 0}
          />
        )}

        <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
          <button className="btn btn-primary" onClick={() => setReceiveOpen(true)}>Receive Stock</button>
          <button className="btn btn-ghost" onClick={() => setAdjustOpen(true)}>Adjust Stock</button>
        </div>

        <Sheet open={receiveOpen} onOpenChange={setReceiveOpen}>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Receive Stock</SheetTitle>
            </SheetHeader>
            {variantId && <ReceiveForm variantId={variantId} onSuccess={() => setReceiveOpen(false)} />}
          </SheetContent>
        </Sheet>

        <Sheet open={adjustOpen} onOpenChange={setAdjustOpen}>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Adjust Stock</SheetTitle>
            </SheetHeader>
            {variantId && (
              <AdjustForm
                variantId={variantId}
                currentOnHand={stockData?.onHand ?? 0}
                onSuccess={() => setAdjustOpen(false)}
              />
            )}
          </SheetContent>
        </Sheet>
      </div>
    </AdminLayout>
  );
}
