# delzy-admin — Code Review

**Reviewer:** Frontend tech lead
**Date:** 2026-06-04
**Scope:** Full `src/` review, focus on React composition patterns + correctness.
**Reference standards:** [vercel-composition-patterns], [vercel-react-best-practices].

## Stack

Vite + React 19 SPA · wouter (routing) · TanStack Query · Tailwind v4 · shadcn/ui · react-hook-form + zod (installed).

**Important:** No backend. All data is `useState(MOCK_*)`. No async/data-fetching layer yet — so RSC, server-side, and waterfall rules do not apply. Findings center on composition, correctness, and dead weight.

---

## Severity summary

Status: ✅ done · 🔶 partial · ⏸ deferred (by decision) · ⬜ open

| # | Severity | Status | Finding | Files |
|---|----------|--------|---------|-------|
| 1 | 🔴 Blocker | ✅ | Variant editor loses all edits (uncontrolled inputs) | `variant-editor.tsx` |
| 2 | 🔴 Blocker | ✅ | Category "new" phantom row never cleaned up | `categories.tsx` |
| 3 | 🔴 Blocker | ✅ | Direct nested state mutation | `shipping-cards.tsx`, `footer.tsx` |
| 4 | 🟠 Major | ✅ | Dead shadcn/ui vs custom set — migrated custom onto shadcn | `components/*` |
| 5 | 🟠 Major | ⏸ | TanStack Query mounted but never used — kept as the API seam (see below) | `App.tsx` |
| 6 | 🟠 Major | ✅ | Triple toast system — unified to sonner, radix toast deleted | `App.tsx`, pages |
| 7 | 🟡 Composition | 🔶 | DataTable render-prop driven — now generic `Column<T>`, columns still inline | `data-table.tsx` + pages |
| 8 | 🟡 Composition | ✅ | ConfirmDialog now built on Radix AlertDialog (focus trap/Esc/aria) | `shared.tsx` |
| 9 | 🟡 Composition | ⏸ | `ImageUploader` `multiple` boolean prop — deferred with the real uploader (see below) | `form-controls.tsx` |
| 10 | 🟡 Composition | 🔶 | Inputs now shadcn (forward refs); RHF still not wired | `form-controls.tsx` |
| 11 | 🟡 Maintainability | ✅ | Domain types `Product`/`Category`/`Subscriber` in `lib/types.ts`; all `any` removed; `DataTable<T>` generic | all pages |
| 12 | 🟡 Maintainability | 🔶 | Hardcoded hex → semantic tokens (border/muted/foreground/destructive + new success/warning/price); font-size literals (`text-[14px]`) still raw | all pages |
| 13 | 🟡 Maintainability | ✅ | `240px` → `--spacing-sidebar` token (`w-sidebar`/`ml-sidebar`/`left-sidebar`) | `layout.tsx` +3 |
| 14 | 🟡 Maintainability | ✅ | "MINNA" → "Delzy" (wordmark, copyright, page title/meta); Replit boilerplate removed; mock /minna social URLs blanked | `layout.tsx`, `footer.tsx`, `index.html` |
| 15 | 🟢 Minor | 🔶 | a11y/UX nits — search aria-label + Radix Select done | various |

### Migration note (#4)

Custom hand-rolled UI replaced by thin app wrappers that **compose shadcn/Radix** (one system):
- `Button` → shadcn `Button` (legacy `primary/secondary/danger` names + `isLoading` mapped through)
- `TextInput`/`TextArea` → shadcn `Input`/`Textarea` + `Label` (ref-forwarding, `aria-invalid`)
- `Select` → Radix `Select` — **API changed**: native `onChange(e)` → `onValueChange(v)` + `options` prop
- `FormSection` → shadcn `Card`; `StatusBadge` → `Badge`; `Breadcrumb` → compound `Breadcrumb`
- `DataTable`/`TableToolbar` → shadcn `Table` + `Input`, now generic `DataTable<T>`
- `ConfirmDialog` → Radix `AlertDialog`; toasts → `sonner`

Bundle JS +75 kB gzip’d (real Radix a11y now shipped). Unused `ui/*` files (carousel, chart, menubar, sidebar…) remain tree-shaken — prune later if desired.

---

## Resolution log

Work landed on branch `fix/review-blockers`, one commit per concern:

| Commit | Covers |
|--------|--------|
| `c1ee5ef` | App import + blocker fixes #1–3 |
| `7581f68` | Remove Replit monorepo scaffold |
| `960e5d0` | Migrate custom UI → shadcn/Radix (#4, #6, #8) |
| `236258f` | Domain types, remove all `any` (#11) |
| `4d17196` | Color + sidebar-width tokens (#12, #13) |
| `5a321d7` | Rebrand MINNA → Delzy (#14) |

All states verified after each step: `tsc --noEmit` exit 0, `vite build` passes.

## What was deliberately left (and why)

These are **intentional deferrals**, not misses — each is tied to work that does not exist yet (a real backend) or is low-value churn.

- **#5 — TanStack Query kept as the API seam.** `QueryClientProvider` stays mounted in `App.tsx` though no `useQuery`/`useMutation` exists. The app is 100% mock data (`useState(MOCK_*)`); current "saves/deletes" mutate local state only and reset on reload. When a real API lands, replace the mock `useState` in each page with `useQuery` for reads and `useMutation` + `invalidateQueries` for writes. Removing it now would only mean re-adding it later.

- **#9 — `ImageUploader` `multiple` boolean kept.** Deferred together with the real uploader. The component is currently a **mock**: it ignores the dropped/selected file and inserts one hardcoded Unsplash URL (`handleDrop` never reads `e.dataTransfer.files`; the click path fakes a drag event). A real version needs a hidden `<input type="file">`, reading `dataTransfer.files`, and an upload endpoint (storage → returned URL). Splitting `multiple` into explicit `ImageGallery` / `ImageField` variants is best done in that same pass.

- **#7 — DataTable column defs still inline.** Now type-safe (`Column<T>`) and generic; columns are still rebuilt inline each render (cheap at this data size). Memoize or move to a compound `<Table.Column>` API only if tables grow large.

- **#10 — RHF not wired.** Inputs are now shadcn (forward refs, so `react-hook-form` *could* register them), but forms still use manual `useState`. `react-hook-form` + `@hookform/resolvers` + `zod` are installed and unused — wire them (with `zod` schemas) when forms gain real validation, or drop the deps.

- **#12 — font-size literals.** Hex colors are tokenized; raw font-size utilities (`text-[14px]`, `text-[13px]`) remain. Low value, visual-regression risk — left for a dedicated typography-scale pass.

- **Unused `ui/*` shadcn files** (carousel, chart, menubar, sidebar, …) remain in the repo. Tree-shaken out of the bundle, so zero runtime cost; prune for repo tidiness whenever convenient.

### Suggested next steps (when backend work begins)
1. Define API client + `zod` schemas for `Product` / `Category` / `Subscriber`.
2. Swap page `useState(MOCK_*)` → `useQuery` / `useMutation` (activates #5).
3. Build the real `ImageUploader` + split into explicit variants (closes #9).
4. Wire `react-hook-form` + `zod` on `product-edit` and the content forms (closes #10).

---

## 🔴 Blockers

### 1. Variant editor loses all edits — `variant-editor.tsx:104-110`

Inputs use `defaultValue` (uncontrolled). SKU/price/stock edits never enter state. User edits a variant → save → data lost. Generated `variants` array is also derived in render and never persisted.

Also `key={i}` (index keys, line 97) + uncontrolled inputs → input state misaligns when colors/sizes change.

**Fix:** Lift `variants` to state. Controlled inputs. Stable keys (e.g. `` `${v.color}-${v.size}` ``).

### 2. Category "new" phantom row never cleaned up — `categories.tsx:103-107, 82, 27`

"+ New Category" (line 103) injects a fake row `{ id: "new", ... }` into `categories` state.
- **Cancel** (line 82, `setEditingId(null)`) leaves the empty phantom row in the table permanently.
- **Save** (line 27) *appends* a real row but never removes the phantom → duplicate row.

**Fix:** Keep the draft separate from the list, or filter `id === "new"` out on both cancel and save.

### 3. Direct nested state mutation — `shipping-cards.tsx:46-48, 60-62, 71-73`; `footer.tsx:40-42, 51-53`

```js
const newCards = [...cards];          // shallow copy — array is new, objects are NOT
newCards[idx].icon = e.target.value;  // mutates the object still referenced by old state
setCards(newCards);
```

Spread copies the array but nested objects keep the same reference → mutating previous state in place. Works by luck today (setState forces rerender), breaks under StrictMode / concurrent / `memo`. Violates immutability.

**Fix:**
```js
setCards(cards.map((c, i) => i === idx ? { ...c, icon: val } : c));
```

---

## 🟠 Major — architecture & wiring

### 4. ~5,000 LOC dead shadcn/ui — `components/ui/*`

60 files in `components/ui/`. Pages import **zero** of them (only `not-found.tsx` does). Pages instead use a parallel hand-rolled set: `shared.tsx`, `form-controls.tsx`, `data-table.tsx`.

Result: two button impls, two table impls, two dialog systems, two form systems. Every heavy dep (radix ×25, embla, recharts, cmdk, vaul, framer-motion) exists only to feed dead components.

**Decision needed:** shadcn/ui **or** custom set — delete the other. Tree-shaking keeps dead code out of the bundle, but it remains maintenance + dependency-surface cost.

### 5. TanStack Query mounted but never used — `App.tsx:15,43`

`QueryClientProvider` wraps the app, but there is **no `useQuery`/`useMutation` anywhere**. All data is `useState(MOCK_*)`.

**Action:** This is the correct path for the real data layer — wire the API through it, or remove until needed.

### 6. Triple toast system — `hooks/use-toast.ts`, `ui/toast.tsx`/`toaster.tsx`, `ui/sonner.tsx`

Three toast implementations coexist. `ui/sonner.tsx` is dead. `use-toast.ts` defaults are shadcn boilerplate and likely wrong for an admin:
- `TOAST_LIMIT = 1` (only one toast at a time)
- `TOAST_REMOVE_DELAY = 1000000` (~16 min before removal)

**Fix:** Pick one (sonner is the modern choice), delete the rest, set sane limits/timeouts.

---

## 🟡 Composition patterns (explicit review focus)

### 7. `patterns-children-over-render-props` — DataTable render-prop driven — `data-table.tsx:50`

Columns carry `render?: (row) => ReactNode`. Config-table is defensible, but:
- Every page redefines `columns` inline each render (`products.tsx:19`, `categories.tsx:44`, `subscribers.tsx:18`) → new array every render, unmemoized.
- `categories` columns close over `editForm`/`editingId` → tight coupling between table config and page state.

**Fix:** Compound `<Table.Column>` children, or at minimum hoist/memoize column defs.

### 8. `architecture-compound-components` — ConfirmDialog reinvents Radix — `shared.tsx:69`

Hand-rolled modal: no focus trap, no Esc handler, no `role="dialog"`, no aria, no scroll-lock. `ui/alert-dialog.tsx` (Radix) already ships and provides all of these.

**Fix:** Replace with the existing Radix AlertDialog.

### 9. `patterns-explicit-variants` — `ImageUploader` `multiple` boolean — `form-controls.tsx:67`

Boolean toggles single vs multi behavior. Minor. (Contrast: `Button` variant at `shared.tsx:11` is done correctly — string union, not booleans. Use as the model.)

### 10. `react19-no-forwardref` — custom inputs cannot take refs — `form-controls.tsx:26,39,52`

`TextInput`/`TextArea`/`Select` spread props but never forward `ref`. `react-hook-form` + `@hookform/resolvers` are installed; `register()` needs the ref. Forms currently use manual `useState` (`product-edit.tsx:18`).

**Fix (React 19):** accept `ref` as a normal prop and forward it; then wire RHF — or drop the RHF deps.

---

## 🟡 Maintainability

### 11. Pervasive `any`, no domain types

`data: any[]`, `render: (row: any)` (`data-table.tsx:50`), `handleEdit(category: any)` (`categories.tsx:20`). No `Product`/`Category`/`Subscriber` types.

**Fix:** Define domain models, make `DataTable<T>` generic. Single biggest long-term cost for client handoff.

### 12. Design tokens ignored

`index.css` defines 162 CSS-variable lines (shadcn theme), but pages hardcode hex:

| hex | count |
|-----|-------|
| `#e5e5e5` | 28 |
| `#696969` | 14 |
| `#d7373c` | 11 |
| `#222222` | 10 |
| `#f5f5f5` | 8 |

Plus magic font sizes (`text-[14px]`) throughout. No theming possible.

**Fix:** Map to Tailwind tokens / CSS vars.

### 13. Layout magic numbers duplicated — `layout.tsx:53`, `product-edit.tsx:130`, `shipping-cards.tsx:80`, `footer.tsx:72`

Sidebar width `240px` hardcoded as `ml-[240px]` / `left-[240px]` in 4 files. Change once = break three.

**Fix:** Token / CSS var (e.g. `--sidebar-w`).

### 14. "MINNA" branding leftover — `layout.tsx:19`, `footer.tsx:17`

Logo and copyright say "MINNA"; project is delzy-admin. Template residue — confirm intended brand with client.

---

## 🟢 Minor

- `form-controls.tsx:88` — ImageUploader click fires a synthetic drag event; works for mock only. Replace with real `<input type=file>` when wiring uploads.
- `data-table.tsx:24` — search input has no `aria-label`.
- `product-edit.tsx:55-61` — editing name overwrites a manually-edited slug.
- `footer.tsx:47` — checkbox not associated with a `<label htmlFor>` (uses sibling `<span>`).

---

## Recommended order of work

1. **Blockers (#1–3)** — data loss/corruption. One focused PR.
2. **Component strategy (#4)** — shadcn vs custom. Removes ~5k LOC + half the deps.
3. **Domain types (#11)** — generic `DataTable<T>`.
4. **Data layer (#5)** — wire react-query to API or remove.
5. **Polish** — tokens (#12/13), single toast (#6), Radix dialog (#8).

[vercel-composition-patterns]: https://github.com/vercel-labs (skill: vercel-composition-patterns)
[vercel-react-best-practices]: https://github.com/vercel-labs (skill: vercel-react-best-practices)
