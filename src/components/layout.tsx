import React from "react";
import { Link, useLocation } from "wouter";

export function Sidebar() {
  const [location] = useLocation();

  const links = [
    { label: "Products", href: "/admin/products" },
    { label: "Categories", href: "/admin/categories" },
    { label: "Homepage Content", href: "/admin/homepage" },
    { label: "Shipping Cards", href: "/admin/shipping-cards" },
    { label: "Footer", href: "/admin/footer" },
    { label: "Email Subscribers", href: "/admin/subscribers" },
  ];

  return (
    <div className="w-sidebar h-screen bg-sidebar text-sidebar-foreground p-6 flex flex-col fixed left-0 top-0">
      <div className="w-[96px] mb-8">
        <div className="text-2xl font-bold tracking-tight">DELZY</div>
      </div>
      <nav className="flex flex-col gap-1 flex-1">
        {links.map((link) => {
          const isActive = location.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`text-[14px] px-3 py-2 rounded-sm transition-colors ${
                isActive ? "bg-sidebar-primary text-sidebar-primary-foreground font-medium" : "text-sidebar-foreground/70 hover:text-sidebar-foreground"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export function TopBar({ title }: { title: string }) {
  return (
    <div className="h-[64px] bg-background border-b border-border px-8 flex items-center sticky top-0 z-10">
      <h1 className="text-[20px] font-medium text-foreground">{title}</h1>
    </div>
  );
}

export function AdminLayout({ children, title }: { children: React.ReactNode; title: string }) {
  return (
    <div className="min-h-screen bg-muted flex">
      <Sidebar />
      <div className="flex-1 ml-sidebar flex flex-col min-w-0">
        <TopBar title={title} />
        <main className="p-8 flex-1 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
