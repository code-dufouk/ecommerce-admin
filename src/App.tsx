import React, { Suspense } from "react";
import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

import NotFound from "@/pages/not-found";
import Products from "@/pages/products";
import ProductEdit from "@/pages/product-edit";
import Categories from "@/pages/categories";
import Variants from "@/pages/variants";
import Homepage from "@/pages/homepage";
import ShippingCards from "@/pages/shipping-cards";
import Footer from "@/pages/footer";
import Subscribers from "@/pages/subscribers";

const Inventory = React.lazy(() => import("@/pages/inventory"));
const InventoryProduct = React.lazy(() => import("@/pages/inventory-product"));
const InventoryDetail = React.lazy(() => import("@/pages/inventory-detail"));

const queryClient = new QueryClient();

function Router() {
  return (
    <Suspense fallback={<div />}>
      <Switch>
        <Route path="/">
          <Redirect to="/admin/products" />
        </Route>
        <Route path="/admin">
          <Redirect to="/admin/products" />
        </Route>

        <Route path="/admin/products" component={Products} />
        <Route path="/admin/products/new" component={ProductEdit} />
        <Route path="/admin/products/:id/edit" component={ProductEdit} />
        <Route path="/admin/products/:id/variants" component={Variants} />
        <Route path="/admin/categories" component={Categories} />
        <Route path="/admin/homepage" component={Homepage} />
        <Route path="/admin/shipping-cards" component={ShippingCards} />
        <Route path="/admin/footer" component={Footer} />
        <Route path="/admin/subscribers" component={Subscribers} />
        <Route path="/admin/inventory" component={Inventory} />
        <Route path="/admin/inventory/product/:productId" component={InventoryProduct} />
        <Route path="/admin/inventory/variant/:variantId" component={InventoryDetail} />

        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
