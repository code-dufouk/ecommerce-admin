# Validata Phase 1 — Tokens + Shell Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Update design tokens in `src/index.css` and rewrite `src/components/layout.tsx` to implement the Validata navy+orange design system shell.

**Architecture:** Two-file change. Token vars updated in-place (same CSS var names, new HSL values) so all shadcn components inherit the new palette automatically. Shell rewritten as three exports: `Sidebar`, `TopBar`, `AdminLayout` — same public API as before so no page files change.

**Tech Stack:** React 19, Tailwind v4 (CSS-var based), Lucide React, wouter

---

## File Map

| File | Action | Responsibility |
|---|---|---|
| `src/index.css` | Modify | Font import, color token values, new semantic vars, shadow vars, radius vars |
| `src/components/layout.tsx` | Full rewrite | Sidebar (navy, icons, active state), TopBar (breadcrumb, user), AdminLayout (bg, padding) |

No other files touched.

---

## Task 1: Update Font Import

**Files:**
- Modify: `src/index.css:1`

- [ ] **Step 1: Replace the Google Fonts import at the top of `src/index.css`**

Find this line (line 1):
```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');
```

Replace with:
```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Poppins:wght@600;700&family=JetBrains+Mono:wght@400&display=swap');
```

- [ ] **Step 2: Add `--font-display` to the `@theme inline` block and update sidebar width + font vars**

In the `@theme inline` block, find:
```css
  --spacing-sidebar: 240px;
```
Replace with:
```css
  --spacing-sidebar: 220px;
```

In the same `@theme inline` block, find:
```css
  --font-sans: var(--app-font-sans);
  --font-serif: var(--app-font-serif);
  --font-mono: var(--app-font-mono);
```
Replace with:
```css
  --font-sans: var(--app-font-sans);
  --font-display: var(--app-font-display);
  --font-serif: var(--app-font-serif);
  --font-mono: var(--app-font-mono);
```

In the `:root` block, find:
```css
  --app-font-sans: 'Inter', sans-serif;
  --app-font-serif: Georgia, serif;
  --app-font-mono: Menlo, monospace;
```
Replace with:
```css
  --app-font-sans: 'Inter', sans-serif;
  --app-font-display: 'Poppins', sans-serif;
  --app-font-serif: Georgia, serif;
  --app-font-mono: 'JetBrains Mono', monospace;
```

- [ ] **Step 3: Run typecheck to confirm no errors**

```bash
cd /home/mave/projects/ecommerce_project/delzy_admin && npm run typecheck
```
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add src/index.css
git commit -m "style: add Poppins + JetBrains Mono fonts, shrink sidebar to 220px"
```

---

## Task 2: Update Color Tokens

**Files:**
- Modify: `src/index.css` — `:root` color vars block

- [ ] **Step 1: Replace all color vars in the `:root` block**

Find the entire section from `--background:` through `--price:` (inside `:root`) and replace with:

```css
  --background: 48 24% 96%;        /* #F7F6F2 off-white page bg */
  --foreground: 202 36% 9%;        /* #0F1A20 */
  --border: 48 15% 87%;            /* #E2E0D8 warm gray */
  --card: 0 0% 100%;               /* #FFFFFF */
  --card-foreground: 202 36% 9%;   /* #0F1A20 */
  --card-border: 48 15% 87%;       /* #E2E0D8 */

  --sidebar: 202 76% 13%;          /* #08283B navy */
  --sidebar-foreground: 0 0% 100%;
  --sidebar-border: 202 76% 13%;
  --sidebar-primary: 21 100% 50%;  /* #FF5A00 orange — active marker */
  --sidebar-primary-foreground: 0 0% 100%;
  --sidebar-accent: 203 66% 17%;   /* #0F3349 navy-2 */
  --sidebar-accent-foreground: 0 0% 100%;
  --sidebar-ring: 48 15% 87%;

  --popover: 0 0% 100%;
  --popover-foreground: 202 36% 9%;
  --popover-border: 48 15% 87%;

  --primary: 21 100% 50%;          /* #FF5A00 orange */
  --primary-foreground: 0 0% 100%;
  --secondary: 0 0% 100%;
  --secondary-foreground: 202 36% 9%;

  --muted: 48 24% 96%;             /* #F7F6F2 */
  --muted-foreground: 202 11% 40%; /* #5A6870 */

  --accent: 48 24% 96%;
  --accent-foreground: 202 36% 9%;

  --destructive: 0 57% 41%;        /* #A32D2D */
  --destructive-foreground: 0 0% 100%;

  --input: 48 15% 87%;             /* #E2E0D8 */
  --ring: 21 100% 50%;             /* #FF5A00 — focus rings are orange */

  /* Status semantics */
  --success: 145 61% 26%;          /* #1A6B3C */
  --success-foreground: 0 0% 100%;
  --warning: 36 100% 24%;          /* #7A4A00 */
  --warning-foreground: 0 0% 100%;
  --price: 21 100% 50%;            /* orange */
```

- [ ] **Step 2: Add new semantic vars after the status block (still inside `:root`)**

Directly after `--price: 21 100% 50%;`, add:

```css
  /* Validata semantic surfaces */
  --surface-alt: 14 100% 98%;      /* #FFF8F6 zebra rows, hover surface */
  --success-bg: 86 47% 91%;        /* #EAF3DE */
  --danger-bg: 0 74% 95%;          /* #FCEBEB */
  --warning-bg: 41 91% 91%;        /* #FDF0D5 */
  --info: 207 26% 37%;             /* #466177 category chip text */
  --info-bg: 208 100% 90%;         /* #CAE6FF category chip bg */
  --border-soft: rgba(226,224,216,0.5);
```

- [ ] **Step 3: Add new color tokens to `@theme inline`**

In the `@theme inline` block, after `--color-price: hsl(var(--price));`, add:

```css
  --color-surface-alt: hsl(var(--surface-alt));
  --color-success-bg: hsl(var(--success-bg));
  --color-danger-bg: hsl(var(--danger-bg));
  --color-warning-bg: hsl(var(--warning-bg));
  --color-info: hsl(var(--info));
  --color-info-bg: hsl(var(--info-bg));
```

- [ ] **Step 4: Replace the shadow vars in `:root`**

Find the shadow vars block (lines with `--shadow-2xs` through `--shadow-2xl` and `--tracking-normal`):
```css
  --shadow-2xs: 0px 2px 0px 0px hsl(202.8169 89.1213% 53.1373% / 0.00);
  --shadow-xs: 0px 2px 0px 0px hsl(202.8169 89.1213% 53.1373% / 0.00);
  --shadow-sm: ...
  ...
```

Replace the entire shadow block with:
```css
  --shadow-2xs: 0 1px 2px rgba(0,0,0,0.05);
  --shadow-xs: 0 1px 2px rgba(0,0,0,0.05);
  --shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
  --shadow: 0 1px 2px rgba(0,0,0,0.05);
  --shadow-md: 0 4px 16px rgba(8,40,59,0.11);
  --shadow-lg: 0 4px 16px rgba(8,40,59,0.11);
  --shadow-xl: 0 8px 28px -4px rgba(8,40,59,0.22);
  --shadow-2xl: 0 8px 28px -4px rgba(8,40,59,0.22);

  /* Validata named shadows */
  --shadow-card: 0 1px 2px rgba(0,0,0,0.05);
  --shadow-hover: 0 4px 16px rgba(8,40,59,0.11);
  --shadow-pop: 0 8px 28px -4px rgba(8,40,59,0.22);
  --ring-focus: 0 0 0 3px rgba(255,90,0,0.22);
  --tracking-normal: 0em;
  --spacing: 0.25rem;
```

Also find and replace the identical shadow block in the `.dark` section with the same values.

- [ ] **Step 5: Add card and modal radius vars to `:root`**

After `--radius: 0.125rem; /* 2px */`, add:
```css
  --radius-card: 6px;
  --radius-modal: 8px;
```

- [ ] **Step 6: Run typecheck**

```bash
cd /home/mave/projects/ecommerce_project/delzy_admin && npm run typecheck
```
Expected: no errors.

- [ ] **Step 7: Commit**

```bash
git add src/index.css
git commit -m "style: apply Validata color tokens, shadows, and radius vars"
```

---

## Task 3: Rewrite Shell (`src/components/layout.tsx`)

**Files:**
- Modify: `src/components/layout.tsx` (full rewrite)

The public API stays identical to avoid touching page files:
- `Sidebar` — no props
- `TopBar({ title })` — keeps `title` prop (passed through from AdminLayout, shown as breadcrumb current-page label)
- `AdminLayout({ children, title })` — unchanged signature

- [ ] **Step 1: Write the new `src/components/layout.tsx`**

Replace the entire file with:

```tsx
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
} from "lucide-react";

// ─── Sidebar ─────────────────────────────────────────────────────────────────

type NavItem =
  | { kind: "link"; label: string; href: string; icon: React.ReactNode }
  | { kind: "placeholder"; label: string; icon: React.ReactNode; badge?: string }
  | { kind: "divider" };

const NAV_ITEMS: NavItem[] = [
  { kind: "link",        label: "Products",   href: "/admin/products",   icon: <Package   size={15} strokeWidth={2} /> },
  { kind: "link",        label: "Categories", href: "/admin/categories", icon: <Tag       size={15} strokeWidth={2} /> },
  { kind: "placeholder", label: "Dashboard",  icon: <LayoutDashboard    size={15} strokeWidth={2} /> },
  { kind: "placeholder", label: "Orders",     icon: <ShoppingCart       size={15} strokeWidth={2} />, badge: "12" },
  { kind: "placeholder", label: "Customers",  icon: <Users              size={15} strokeWidth={2} /> },
  { kind: "divider" },
  { kind: "placeholder", label: "Settings",   icon: <Settings           size={15} strokeWidth={2} /> },
  { kind: "placeholder", label: "Logout",     icon: <LogOut             size={15} strokeWidth={2} /> },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="w-sidebar h-screen bg-sidebar text-sidebar-foreground flex flex-col fixed left-0 top-0">
      {/* Brand */}
      <div className="flex items-center gap-[9px] px-4 py-[18px] border-b border-white/[0.07]">
        <div
          className="w-[30px] h-[30px] rounded flex items-center justify-center shrink-0 text-white font-bold text-[13px]"
          style={{ background: "#FF5A00", fontFamily: "Poppins, sans-serif" }}
        >
          S
        </div>
        <div className="flex flex-col">
          <span className="text-white font-bold text-[15px] leading-tight" style={{ fontFamily: "Poppins, sans-serif" }}>
            StoreAdmin
          </span>
          <span className="text-white/40 text-[10px] tracking-[0.3px]">Ecommerce CMS</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex flex-col flex-1 pt-2">
        <div className="px-4 pt-3 pb-1 text-[10px] font-semibold tracking-[1px] uppercase text-white/30">
          Manage
        </div>

        {NAV_ITEMS.map((item, i) => {
          if (item.kind === "divider") {
            return <hr key={i} className="border-white/[0.07] mx-4 my-2" />;
          }

          if (item.kind === "placeholder") {
            return (
              <div
                key={item.label}
                className="flex items-center gap-[10px] px-4 py-[9px] text-[13.5px] font-medium text-white/40 cursor-default pointer-events-none"
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge && (
                  <span className="ml-auto text-white text-[10.5px] font-bold px-[6px] py-px rounded-full" style={{ background: "#FF5A00" }}>
                    {item.badge}
                  </span>
                )}
              </div>
            );
          }

          const isActive = location.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={[
                "relative flex items-center gap-[10px] px-4 py-[9px] text-[13.5px] font-medium transition-colors",
                isActive
                  ? "text-white bg-white/[0.08]"
                  : "text-white/70 hover:text-white hover:bg-white/[0.05]",
              ].join(" ")}
            >
              {isActive && (
                <span
                  className="absolute left-0 top-0 bottom-0 w-[3px] rounded-r-sm"
                  style={{ background: "#FF5A00" }}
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
          style={{ background: "#FF5A00" }}
        >
          Admin
        </span>
        <div
          className="w-[30px] h-[30px] rounded-full flex items-center justify-center text-white text-[11px] font-semibold shrink-0"
          style={{ background: "#08283B" }}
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
          {children}
        </main>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Run typecheck**

```bash
cd /home/mave/projects/ecommerce_project/delzy_admin && npm run typecheck
```
Expected: no errors. If `size` prop errors appear on Lucide icons, confirm `lucide-react` version supports numeric `size` prop (it does since v0.263+).

- [ ] **Step 3: Commit**

```bash
git add src/components/layout.tsx
git commit -m "feat: implement Validata shell (navy sidebar, orange accents, breadcrumb topbar)"
```

---

## Task 4: Visual Verification

**Files:** none — run and inspect

- [ ] **Step 1: Start the dev server**

```bash
cd /home/mave/projects/ecommerce_project/delzy_admin && npm run dev
```

Open `http://localhost:5173` (or whatever port Vite prints).

- [ ] **Step 2: Check each success criterion**

Navigate to `/admin/products`, then `/admin/categories`. Verify:

| Criterion | How to check |
|---|---|
| Sidebar 220px, navy `#08283B` bg | Dev tools → Elements → sidebar div width |
| "StoreAdmin / Ecommerce CMS" brand header visible | Visual |
| Active nav item has orange left border (`#FF5A00`) | Visual — Products active on `/admin/products` |
| Placeholder items (Dashboard, Orders, Customers, Settings, Logout) are dimmed, unclickable | Try clicking — nothing should happen |
| Orders badge "12" visible in orange pill | Visual |
| Topbar 56px (`h-14`), white bg, 1px warm-gray bottom border | Dev tools → computed height |
| Breadcrumb: "Home › Products" on `/admin/products` | Visual |
| User name "Jacob Quaye" + orange "Admin" pill + navy "JQ" avatar | Visual |
| Page background off-white `#F7F6F2` | Dev tools → body background-color |
| Focus ring orange: click any input on the product form | Tab to input, inspect ring color |
| Primary buttons orange: look at any `<Button>` on pages | Visual |
| Poppins font loaded on brand name | Dev tools → Computed → font-family on `.brand-name` span |

- [ ] **Step 3: If all pass, stop the server and commit verification note**

```bash
git commit --allow-empty -m "chore: visual verification passed for Validata Phase 1 shell"
```

---

## Self-Review

**Spec coverage check:**

| Spec requirement | Task covering it |
|---|---|
| Google Fonts: Poppins 600/700, JetBrains Mono | Task 1, Step 1 |
| `--font-display` Tailwind token | Task 1, Step 2 |
| Sidebar width 220px | Task 1, Step 2 |
| Color tokens: navy, orange, off-white, warm-gray border | Task 2, Step 1 |
| New semantic vars: surface-alt, success-bg, danger-bg, warning-bg, info, info-bg | Task 2, Step 2 |
| New Tailwind color tokens for semantic vars | Task 2, Step 3 |
| Shadow vars: shadow-card, shadow-hover, shadow-pop, ring-focus | Task 2, Step 4 |
| Radius vars: radius-card, radius-modal | Task 2, Step 5 |
| Sidebar: brand header, orange mark, "StoreAdmin / Ecommerce CMS" | Task 3, Step 1 |
| Sidebar: "MANAGE" section label | Task 3, Step 1 |
| Sidebar: active item — orange left border + white/08 bg | Task 3, Step 1 |
| Sidebar: placeholder items dimmed, non-interactive | Task 3, Step 1 |
| Sidebar: Orders badge "12" | Task 3, Step 1 |
| TopBar: 56px height | Task 3, Step 1 (`h-14`) |
| TopBar: breadcrumb Home › {title} | Task 3, Step 1 |
| TopBar: user name + orange Admin pill + navy avatar | Task 3, Step 1 |
| AdminLayout: off-white bg, 26px 30px padding | Task 3, Step 1 |
| No page files changed | Verified — `AdminLayout` props identical |
