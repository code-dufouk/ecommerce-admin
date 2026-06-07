# Validata Design System — Delzy Admin

**Date:** 2026-06-07  
**Branch:** fix/review-blockers  
**Scope:** Foundation phase (tokens + shell). Pages phase follows separately.

---

## Overview

Implement the Validata design system (navy + orange enterprise palette) across the Delzy Admin site. Work is split into two phases:

- **Phase 1 (this spec):** Design tokens + shell (sidebar + topbar) — `index.css` + `layout.tsx`
- **Phase 2 (separate spec):** Pages — Products list, Product Form, Variants page (new), Categories

---

## Decisions Made

| Question | Decision |
|---|---|
| Sidebar nav | Spec exactly: Dashboard, Products, Categories, Orders (badge), Customers, divider, Settings, Logout |
| Non-spec pages | Homepage Content, Shipping Cards, Footer, Subscribers removed from sidebar nav; routes kept |
| Branding | "StoreAdmin / Ecommerce CMS" (follows spec exactly) |
| Token strategy | Update existing shadcn HSL vars in-place; same var names, Validata values |
| Approach | Foundation-first: tokens + shell as Phase 1; pages as Phase 2 |

---

## Phase 1: Design Tokens (`src/index.css`)

### Changes

**Google Fonts import** — add Poppins (600, 700) and JetBrains Mono (400) alongside existing Inter:

```
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Poppins:wght@600;700&family=JetBrains+Mono&display=swap');
```

**Font vars** — update `--app-font-mono` to JetBrains Mono; add Poppins as `--app-font-display`:

```css
--app-font-sans: 'Inter', sans-serif;
--app-font-display: 'Poppins', sans-serif;
--app-font-mono: 'JetBrains Mono', monospace;
```

Add `--font-display: var(--app-font-display)` to the `@theme inline` block.

**Sidebar width** — change `--spacing-sidebar` from `240px` to `220px`.

**Color token updates** (`:root` block) — update existing vars to Validata hex values:

| CSS var | Old value | New value | Validata token |
|---|---|---|---|
| `--background` | `0 0% 100%` | `40 20% 96%` ≈ `#F7F6F2` | `--bg` |
| `--foreground` | `0 0% 13.3%` | `200 33% 9%` ≈ `#0F1A20` | `--text` |
| `--card` | `0 0% 100%` | `0 0% 100%` | `--surface` (unchanged) |
| `--card-foreground` | `0 0% 13.3%` | `200 33% 9%` | `--text` |
| `--border` | `0 0% 89.8%` | `40 14% 87%` ≈ `#E2E0D8` | `--border` |
| `--input` | `0 0% 89.8%` | `40 14% 87%` | `--border` |
| `--muted` | `0 0% 96.1%` | `40 20% 96%` | `--bg` |
| `--muted-foreground` | `0 0% 41.2%` | `200 10% 39%` ≈ `#5A6870` | `--text-secondary` |
| `--primary` | `0 0% 0%` | `21 100% 50%` ≈ `#FF5A00` | `--orange` |
| `--primary-foreground` | `0 0% 100%` | `0 0% 100%` | white (unchanged) |
| `--secondary` | `0 0% 100%` | `0 0% 100%` | white (unchanged) |
| `--secondary-foreground` | `0 0% 0%` | `200 33% 9%` | `--text` |
| `--accent` | `0 0% 96.1%` | `40 20% 96%` | `--bg` |
| `--accent-foreground` | `0 0% 13.3%` | `200 33% 9%` | `--text` |
| `--destructive` | `358 62% 52.9%` | `0 57% 40%` ≈ `#A32D2D` | `--danger` |
| `--ring` | `0 0% 0%` | `21 100% 50%` | `--orange` (focus rings become orange) |
| `--sidebar` | `0 0% 0%` | `204 73% 14%` ≈ `#08283B` | `--navy` |
| `--sidebar-foreground` | `0 0% 100%` | `0 0% 100%` | white (unchanged) |
| `--sidebar-accent` | `0 0% 13.3%` | `204 65% 19%` ≈ `#0F3349` | `--navy-2` |
| `--sidebar-primary` | `0 0% 100%` | `21 100% 50%` | `--orange` (active item marker) |
| `--success` | `154 97% 25%` | `150 61% 26%` ≈ `#1A6B3C` | `--success` |
| `--warning` | `58 83% 57%` | `37 100% 24%` ≈ `#7A4A00` | `--warning` |

**New semantic vars** added to `:root`:

```css
--surface-alt: 20 100% 98%;   /* #FFF8F6 — zebra rows, hover surface */
--success-bg: 88 44% 87%;     /* #EAF3DE */
--danger-bg: 0 67% 95%;       /* #FCEBEB */
--warning-bg: 38 93% 93%;     /* #FDF0D5 */
--info: 204 25% 43%;          /* #466177 */
--info-bg: 207 100% 90%;      /* #CAE6FF */
--border-soft: 40 14% 87% / 0.5; /* rgba(226,224,216,0.5) */
```

**Shadow vars** — replace the zero-opacity placeholders with spec values:

```css
--shadow-card: 0 1px 2px rgba(0,0,0,0.05);
--shadow-hover: 0 4px 16px rgba(8,40,59,0.11);
--shadow-pop: 0 8px 28px -4px rgba(8,40,59,0.22);
--ring-focus: 0 0 0 3px rgba(255,90,0,0.22);
```

**Radius** — spec uses 2px for buttons/inputs, 6px for cards, 8px for modals. Current `--radius: 0.125rem` (2px) is already correct for buttons. Add:

```css
--radius-card: 6px;
--radius-modal: 8px;
```

---

## Phase 1: Shell (`src/components/layout.tsx`)

### Sidebar

Replace current `Sidebar` component. Key changes:

**Brand header:**
- 30×30px orange square-radius mark (bg `#FF5A00`, `border-radius: 4px`) containing letter "S"
- "StoreAdmin" in Poppins 700 15px white
- "Ecommerce CMS" in Inter 10px `rgba(255,255,255,0.4)`

**Nav structure:**
```
[section label: MANAGE]
  Dashboard         (layout-dashboard icon)   — placeholder, non-interactive (opacity-50, cursor-default)
  Products          (package icon)            → /admin/products
  Categories        (tag icon)                → /admin/categories
  Orders            (shopping-cart icon)      — placeholder + badge "12", non-interactive
  Customers         (users icon)              — placeholder, non-interactive
[divider]
  Settings          (settings icon)           — placeholder, non-interactive
  Logout            (log-out icon)            — placeholder, non-interactive
```

Placeholder items render as nav items but have no `href` and `pointer-events: none` — they appear dimmed (opacity 0.4) so users can see the nav structure without being able to click dead links.

**Nav item active state:**
- `background: rgba(255,255,255,0.08)`
- `color: white`
- `border-left: 3px solid #FF5A00` (via `::before` pseudo or left border utility)

**Nav item idle:** `color: rgba(255,255,255,0.7)`, hover: `background: rgba(255,255,255,0.05)`

**Icon size:** 15px, `stroke-width={2}`, `stroke-linecap="round"`

**Padding:** `9px 16px` per item, `10px` gap between icon and label

### Topbar

Replace current `TopBar` component. Key changes:

- Height `56px` (↓ from 64px)
- Left: breadcrumb — `Home › {page}` where Home is `#5A6870` and current page is `#0F1A20 font-semibold`
- Right: user name (Inter 500 13.5px) + orange "Admin" pill + 30px circular navy avatar with initials
- User name and initials: hardcoded as "Jacob Quaye" / "JQ" (no auth system in scope)
- Breadcrumb derives current page label from route using `useLocation()`

### AdminLayout

- `bg-background` (now `#F7F6F2`) replaces `bg-muted`
- `main` padding: `26px 30px` (↓ from `p-8`)
- Sidebar width: `220px` (CSS var already updated via `--spacing-sidebar`)
- Max content width: `1300px` centered

---

## Files Changed (Phase 1)

| File | Change |
|---|---|
| `src/index.css` | Token updates, new vars, font import, shadow vars |
| `src/components/layout.tsx` | Full rewrite of `Sidebar`, `TopBar`, `AdminLayout` |

No other files touched in Phase 1.

---

## Out of Scope (Phase 1)

- Products page rebuild → Phase 2
- Product Form rebuild → Phase 2
- Variants page (new route) → Phase 2
- Categories page rebuild → Phase 2
- Any pages not in spec (Homepage, Shipping Cards, Footer, Subscribers)

---

## Success Criteria (Phase 1)

- [ ] Sidebar renders at 220px, navy `#08283B` bg
- [ ] Active nav item has orange left border, correct items highlighted per route
- [ ] Topbar at 56px with breadcrumb and user info
- [ ] Page background is off-white `#F7F6F2`
- [ ] Focus rings are orange (test any input)
- [ ] Primary buttons are orange
- [ ] Poppins loads (visible on any Poppins-tagged text)
- [ ] JetBrains Mono loads (visible once pages use it)
- [ ] No TypeScript errors (`npm run typecheck`)
