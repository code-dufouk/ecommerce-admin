import React from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  Package,
  Tag,
  ShoppingCart,
  Users,
  Settings,
  LogOut,
  Warehouse,
} from "lucide-react";
import { logout } from "@/lib/auth-api";
import { setUnauthenticated } from "@/lib/auth";

// ─── Sidebar ─────────────────────────────────────────────────────────────────

type NavItem =
  | { kind: "link"; label: string; href: string; icon: React.ReactNode }
  | { kind: "placeholder"; label: string; icon: React.ReactNode; badge?: string }
  | { kind: "action"; label: string; icon: React.ReactNode; onClick: () => void }
  | { kind: "divider" };

const NAV_ITEMS: NavItem[] = [
  { kind: "placeholder", label: "Dashboard",  icon: <LayoutDashboard size={15} strokeWidth={2} /> },
  { kind: "link",        label: "Products",   href: "/admin/products",   icon: <Package   size={15} strokeWidth={2} /> },
  { kind: "link",        label: "Categories", href: "/admin/categories", icon: <Tag       size={15} strokeWidth={2} /> },
  { kind: "link",        label: "Inventory",  href: "/admin/inventory",  icon: <Warehouse size={15} strokeWidth={2} /> },
  { kind: "placeholder", label: "Orders",     icon: <ShoppingCart       size={15} strokeWidth={2} />, badge: "12" },
  { kind: "placeholder", label: "Customers",  icon: <Users              size={15} strokeWidth={2} /> },
  { kind: "divider" },
  { kind: "placeholder", label: "Settings",   icon: <Settings           size={15} strokeWidth={2} /> },
  {
    kind: "action",
    label: "Logout",
    icon: <LogOut size={15} strokeWidth={2} />,
    onClick: () => {
      void (async () => {
        await logout();
        setUnauthenticated();
        window.location.assign("/login");
      })();
    },
  },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="w-sidebar h-screen bg-sidebar text-sidebar-foreground flex flex-col fixed left-0 top-0">
      {/* Brand */}
      <div className="flex items-center gap-[9px] px-4 py-[18px] border-b border-sidebar-foreground/[0.07]">
        <div
          className="w-[30px] h-[30px] rounded flex items-center justify-center shrink-0 text-white font-bold text-[13px]"
          style={{ background: "var(--color-sidebar-primary)", fontFamily: "var(--app-font-display)" }}
        >
          S
        </div>
        <div className="flex flex-col">
          <span className="text-sidebar-foreground font-bold text-[15px] leading-tight" style={{ fontFamily: "var(--app-font-display)" }}>
            StoreAdmin
          </span>
          <span className="text-sidebar-foreground/40 text-[10px] tracking-[0.3px]">Ecommerce CMS</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex flex-col flex-1 pt-2">
        <div className="px-4 pt-3 pb-1 text-[10px] font-semibold tracking-[1px] uppercase text-sidebar-foreground/30">
          Manage
        </div>

        {NAV_ITEMS.map((item, i) => {
          if (item.kind === "divider") {
            return <hr key={i} className="border-sidebar-foreground/[0.07] mx-4 my-2" />;
          }

          if (item.kind === "placeholder") {
            return (
              <div
                key={item.label}
                className="flex items-center gap-[10px] px-4 py-[9px] text-[13.5px] font-medium text-sidebar-foreground/40 cursor-default pointer-events-none"
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge && (
                  <span className="ml-auto text-white text-[10.5px] font-bold px-[6px] py-px rounded-full" style={{ background: "var(--color-sidebar-primary)" }}>
                    {item.badge}
                  </span>
                )}
              </div>
            );
          }

          if (item.kind === "action") {
            return (
              <button
                key={item.label}
                onClick={item.onClick}
                className="flex items-center gap-[10px] px-4 py-[9px] text-[13.5px] font-medium text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-foreground/[0.05] transition-colors text-left"
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          }

          const isActive = location === item.href || location.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={[
                "relative flex items-center gap-[10px] px-4 py-[9px] text-[13.5px] font-medium transition-colors",
                isActive
                  ? "text-sidebar-foreground bg-sidebar-foreground/[0.08]"
                  : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-foreground/[0.05]",
              ].join(" ")}
            >
              {isActive && (
                <span
                  className="absolute left-0 top-0 bottom-0 w-[3px] rounded-r-sm"
                  style={{ background: "var(--color-sidebar-primary)" }}
                />
              )}
              {item.icon}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

// ─── TopBar ──────────────────────────────────────────────────────────────────

export function TopBar({ title }: { title: string }) {
  return (
    <div className="h-14 bg-white border-b border-border px-7 flex items-center sticky top-0 z-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-[6px] text-[13.5px]">
        <span className="text-muted-foreground">Home</span>
        <span className="text-muted-foreground text-[11px]">›</span>
        <span className="text-foreground font-semibold">{title}</span>
      </nav>

      {/* User info */}
      <div className="ml-auto flex items-center gap-[10px]">
        <span className="text-[13.5px] font-medium text-foreground">Jacob Quaye</span>
        <span
          className="text-white text-[10.5px] font-bold px-2 py-px rounded-full tracking-[0.2px]"
          style={{ background: "var(--color-sidebar-primary)" }}
        >
          Admin
        </span>
        <div
          className="w-[30px] h-[30px] rounded-full flex items-center justify-center text-white text-[11px] font-semibold shrink-0"
          style={{ background: "var(--color-sidebar)" }}
        >
          JQ
        </div>
      </div>
    </div>
  );
}

// ─── AdminLayout ──────────────────────────────────────────────────────────────

export function AdminLayout({
  children,
  title,
}: {
  children: React.ReactNode;
  title: string;
}) {
  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar />
      <div className="flex-1 ml-sidebar flex flex-col min-w-0">
        <TopBar title={title} />
        <main className="flex-1 overflow-x-hidden" style={{ padding: "26px 30px" }}>
          <div style={{ maxWidth: 1300, margin: "0 auto" }}>{children}</div>
        </main>
      </div>
    </div>
  );
}
