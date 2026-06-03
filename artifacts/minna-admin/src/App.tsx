import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth";

import NotFound from "@/pages/not-found";
import Login from "@/pages/login";
import Products from "@/pages/products";
import ProductEdit from "@/pages/product-edit";
import Categories from "@/pages/categories";
import Homepage from "@/pages/homepage";
import ShippingCards from "@/pages/shipping-cards";
import Footer from "@/pages/footer";
import Subscribers from "@/pages/subscribers";

const queryClient = new QueryClient();

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Redirect to="/admin/login" />;
  return <>{children}</>;
}

function Router() {
  return (
    <Switch>
      <Route path="/">
        <Redirect to="/admin/login" />
      </Route>
      <Route path="/admin">
        <Redirect to="/admin/products" />
      </Route>
      <Route path="/admin/login" component={Login} />
      
      <Route path="/admin/products">
        <AuthGuard><Products /></AuthGuard>
      </Route>
      <Route path="/admin/products/new">
        <AuthGuard><ProductEdit /></AuthGuard>
      </Route>
      <Route path="/admin/products/:id/edit">
        <AuthGuard><ProductEdit /></AuthGuard>
      </Route>
      <Route path="/admin/categories">
        <AuthGuard><Categories /></AuthGuard>
      </Route>
      <Route path="/admin/homepage">
        <AuthGuard><Homepage /></AuthGuard>
      </Route>
      <Route path="/admin/shipping-cards">
        <AuthGuard><ShippingCards /></AuthGuard>
      </Route>
      <Route path="/admin/footer">
        <AuthGuard><Footer /></AuthGuard>
      </Route>
      <Route path="/admin/subscribers">
        <AuthGuard><Subscribers /></AuthGuard>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
        </AuthProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
