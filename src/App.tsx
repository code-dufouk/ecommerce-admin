import React, { Suspense } from "react";
import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

import { RequireAuth } from "@/components/require-auth";
import { AuthProvider } from "@/components/auth-provider";
import NotFound from "@/pages/not-found";
import Login from "@/pages/login";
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

        <Route path="/login" component={Login} />

        <Route path="/admin/products">
          <RequireAuth><Products /></RequireAuth>
        </Route>
        <Route path="/admin/products/new">
          <RequireAuth><ProductEdit /></RequireAuth>
        </Route>
        <Route path="/admin/products/:id/edit">
          <RequireAuth><ProductEdit /></RequireAuth>
        </Route>
        <Route path="/admin/products/:id/variants">
          <RequireAuth><Variants /></RequireAuth>
        </Route>
        <Route path="/admin/categories">
          <RequireAuth><Categories /></RequireAuth>
        </Route>
        <Route path="/admin/homepage">
          <RequireAuth><Homepage /></RequireAuth>
        </Route>
        <Route path="/admin/shipping-cards">
          <RequireAuth><ShippingCards /></RequireAuth>
        </Route>
        <Route path="/admin/footer">
          <RequireAuth><Footer /></RequireAuth>
        </Route>
        <Route path="/admin/subscribers">
          <RequireAuth><Subscribers /></RequireAuth>
        </Route>
        <Route path="/admin/inventory">
          <RequireAuth><Inventory /></RequireAuth>
        </Route>
        <Route path="/admin/inventory/product/:productId">
          <RequireAuth><InventoryProduct /></RequireAuth>
        </Route>
        <Route path="/admin/inventory/variant/:variantId">
          <RequireAuth><InventoryDetail /></RequireAuth>
        </Route>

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
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
