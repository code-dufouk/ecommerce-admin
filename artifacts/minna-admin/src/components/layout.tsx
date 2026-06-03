import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { LogOut } from "lucide-react";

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
    <div className="w-[240px] h-screen bg-black text-white p-6 flex flex-col fixed left-0 top-0">
      <div className="w-[96px] mb-8">
        <div className="text-2xl font-bold tracking-tight">MINNA</div>
      </div>
      <nav className="flex flex-col gap-1 flex-1">
        {links.map((link) => {
          const isActive = location.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`text-[14px] px-3 py-2 rounded-sm transition-colors ${
                isActive ? "bg-white text-black font-medium" : "text-gray-300 hover:text-white"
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
  const { logout } = useAuth();
  
  return (
    <div className="h-[64px] bg-white border-b border-[#e5e5e5] px-8 flex items-center justify-between sticky top-0 z-10">
      <h1 className="text-[20px] font-medium text-black">{title}</h1>
      <div className="flex items-center gap-4">
        <span className="text-[14px] text-[#696969]">admin@minna.com</span>
        <button 
          onClick={logout}
          className="text-[14px] font-medium px-4 py-2 border border-black rounded-sm hover:bg-gray-50 flex items-center gap-2 transition-colors"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </div>
  );
}

export function AdminLayout({ children, title }: { children: React.ReactNode; title: string }) {
  return (
    <div className="min-h-screen bg-[#f5f5f5] flex">
      <Sidebar />
      <div className="flex-1 ml-[240px] flex flex-col min-w-0">
        <TopBar title={title} />
        <main className="p-8 flex-1 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
