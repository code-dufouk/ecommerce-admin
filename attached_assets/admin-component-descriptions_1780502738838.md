# React Component Descriptions — MINNA Ecommerce (Admin)

Generated to mirror the storefront component descriptions. Use as prompt context for Lovable or any React AI builder. Scope strictly derived from the storefront md — manages only the entities and content visible on the storefront.

---

## Global Styles

### Colors
Mirrors storefront tokens. Admin uses a slightly denser, more utilitarian layout but the same palette.

| Token | Hex |
|-------|-----|
| white | #ffffff |
| black | #000000 |
| grey | #e5e5e5 |
| light | #f5f5f5 |
| dark-med | #222222 |
| dark-light | #696969 |
| green | #027d48 |
| red | #d7373c |
| price (orange) | #fa5d42 |
| yellow | #ede735 |

### Typography (Inter font, all weights)
| Token | Size | Weight |
|-------|------|--------|
| Heading 4 | 32px | SemiBold |
| Heading 5 | 24px | Medium |
| Heading 6 | 20px | Medium |
| Subtitle | 20px | Regular |
| Body M | 16px | Regular, letter-spacing -0.02em |
| Body S | 14px | Regular |
| Label | 13px | Medium, uppercase, letter-spacing 0.04em |
| Button | 14px | Medium, center-aligned |

---

## Reusable Components

### AdminLayout
- Two-column shell: sidebar (left, fixed 240px) + content area (right, fluid)
- Content area has a top bar (64px tall) and a scrollable main region
- White background, no border-radius

### Sidebar
- Width 240px, full height, background black (#000000), text white
- Padding 24px
- Logo at top (white SVG, 96px wide), links to /admin
- Nav links (vertical stack, gap 4px, Body S):
  - Products → /admin/products
  - Categories → /admin/categories
  - Homepage Content → /admin/homepage
  - Shipping Cards → /admin/shipping-cards
  - Footer → /admin/footer
  - Email Subscribers → /admin/subscribers
- Active link: white background, black text, border-radius 2px

### TopBar
- Height 64px, white background, bottom border 1px #e5e5e5
- Left: current page title (Heading 6)
- Right: admin email (Body S, dark-light) + Logout button

### Button
- Three variants: primary (black bg, white text), secondary (white bg, black border 1px, black text), danger (red bg #d7373c, white text)
- Padding 12px 20px, border-radius 2px, Button typography
- Fit-content width by default

### DataTable
- Full width, white background
- Header row: light bg (#f5f5f5), Label typography, padding 12px 16px
- Body rows: 1px bottom border #e5e5e5, padding 16px, Body S
- Row hover: light bg (#f5f5f5)
- Pagination footer (right-aligned): page count + prev/next buttons
- Optional left-side checkbox column for bulk select
- Empty state: centered Body M "No items yet" with primary CTA button

### TableToolbar
- Sits above DataTable, horizontal row, space-between
- Left: search input (300px wide, Body S placeholder)
- Right: optional filter dropdowns + primary action Button ("+ New ...")
- Padding 16px 0

### FormSection
- White card, border 1px #e5e5e5, border-radius 2px, padding 24px
- Section title (Heading 6) at top
- Optional helper text below title (Body S, dark-light)
- Vertical stack of fields, gap 20px

### TextInput / TextArea / NumberInput
- Label above (Label typography)
- Input: full width, padding 10px 12px, border 1px #e5e5e5, border-radius 2px, Body M
- Focus state: border color black
- Error state: border color #d7373c, helper text below in red
- TextArea: min-height 120px

### Select
- Same styling as TextInput
- Native select element with custom chevron

### ImageUploader
- Drop zone, dashed 1px border #e5e5e5, min-height 160px, centered icon + "Drop image or click to upload" text
- After upload: thumbnail preview (96×96px), filename, remove button
- Supports multiple images (gallery mode) with drag-to-reorder
- Upload flow: request pre-signed URL from backend, PUT to S3, send returned key to backend

### VariantEditor
- Manages COLOR and SIZE options
- Two sections: Options (define color and size values) + Variants table (auto-generated combinations)
- Options section: tag-style inputs, add new value with Enter
- Variants table columns: Color | Size | SKU | Price | Compare-at | Stock | Active toggle

### StatusBadge
- Pill-shaped, padding 4px 10px, Body S, border-radius 2px
- Variants:
  - Active / In stock — green bg (#027d48), white text
  - Inactive / Out of stock — grey bg (#e5e5e5), dark-med text
  - Draft — yellow bg (#ede735), black text

### Breadcrumb
- Horizontal row, Body S, dark-light text
- Separator: "/" with 8px horizontal padding
- Last item: black text, no link

### ConfirmDialog
- Centered modal, white bg, max-width 480px, padding 32px, border-radius 2px
- Title (Heading 6) + body text (Body M) + button row (right-aligned: secondary Cancel, primary or danger Confirm)
- Backdrop: rgba(0,0,0,0.5)

### Toast
- Top-right fixed position, max-width 360px
- Variants: success (green left border 3px), error (red left border 3px), info (black left border 3px)
- Auto-dismiss after 4s

---

## Page: Login (`/admin/login`)

Background: light (#f5f5f5). Centered card layout.

### Sections

**1. Login Card**
- Centered vertically and horizontally, max-width 400px, white bg, padding 40px, border-radius 2px
- Logo (black SVG, 96px wide) centered at top
- Title: "Admin Sign In" (Heading 5), centered, 24px below logo
- Form (vertical stack, gap 16px):
  - Email TextInput (label "Email")
  - Password TextInput (label "Password", type password)
  - Sign In Button (primary, full width)
- Error message area below form (Body S, red), hidden by default

No sidebar, no top bar on this page.

---

## Page: Products List (`/admin/products`)

Uses AdminLayout. TopBar title: "Products".

### Sections (top to bottom)

**1. TableToolbar**
- Left: search input ("Search by name or SKU")
- Right: Category filter Select + Status filter Select (All / Active / Inactive) + "+ New Product" Button (primary) → /admin/products/new

**2. DataTable**
- Columns:
  - Image (thumbnail, 48×48px)
  - Name (Body S, bold)
  - Category (Body S)
  - Price (orange #fa5d42, Body S)
  - Stock (Body S, total across variants)
  - Status (StatusBadge)
  - Actions (Edit link → /admin/products/:id/edit, Delete button opens ConfirmDialog)
- Pagination: 20 rows per page

---

## Page: Product Create / Edit (`/admin/products/new`, `/admin/products/:id/edit`)

Uses AdminLayout. TopBar title: "New Product" or "Edit Product".

### Sections (top to bottom)

**1. Breadcrumb**
- "Products" → "New Product" (or product name on edit)

**2. Form (two-column layout, gap 24px, max-width 1200px)**

**Left Column (flex 2)**

- **FormSection: Basics**
  - Name TextInput (required)
  - Slug TextInput (auto-generated from name, editable)
  - Description TextArea (required)

- **FormSection: Pricing**
  - Price NumberInput (required, label "Price ($)")
  - Compare-at Price NumberInput (optional, label "Compare-at Price ($)", helper text "Shown as strikethrough on storefront")

- **FormSection: Images**
  - ImageUploader in gallery mode (multiple, drag-to-reorder)
  - First image is used as the main thumbnail

- **FormSection: Variants**
  - VariantEditor (COLOR options + SIZE options + variants table)

- **FormSection: Inventory**
  - If no variants: single Stock NumberInput
  - If variants exist: managed inside VariantEditor table

- **FormSection: Description Extras**
  - Returns Policy TextArea (default text: "Free standard shipping on orders $50+ and free 60-day returns for Minna Members.")

**Right Column (flex 1, sticky, top 24px)**

- **FormSection: Status**
  - Status Select (Draft / Active / Inactive)

- **FormSection: Organization**
  - Category Select (single, required) — populated from /admin/categories
  - Category Tag TextInput (e.g. "Women's button-ups", shown as tag above title on product detail)

- **FormSection: Delivery**
  - Estimated Delivery TextInput (default: "Within 3 days")
  - Delivery Date Range TextInput (default: "January 7-11")

**3. Footer Action Bar**
- Fixed bottom, white bg, top border 1px #e5e5e5, padding 16px 24px
- Right-aligned: secondary Cancel button → /admin/products, primary Save button

---

## Page: Categories (`/admin/categories`)

Uses AdminLayout. TopBar title: "Categories".

### Sections (top to bottom)

**1. TableToolbar**
- Left: search input ("Search categories")
- Right: "+ New Category" Button (primary) — opens inline create row at top of table

**2. DataTable**
- Columns:
  - Name (Body S, bold)
  - Slug (Body S, dark-light)
  - Product Count (Body S)
  - Status (StatusBadge: Active / Inactive)
  - Actions (Edit opens inline edit row, Delete button opens ConfirmDialog)
- Default seed rows: Women, Men

**3. Inline Edit / Create Row**
- Replaces the row in-place when editing or appears at top when creating
- Fields: Name TextInput, Slug TextInput, Status Select
- Right: Save Button (primary), Cancel Button (secondary)

---

## Page: Homepage Content (`/admin/homepage`)

Uses AdminLayout. TopBar title: "Homepage Content".

Manages the dynamic content shown on the storefront Home page.

### Sections (top to bottom)

**1. FormSection: Hero Banner**
- ImageUploader (single image, label "Hero image", helper text "Recommended 1360×600px")
- Optional Link URL TextInput (where the hero clicks through to)
- Save Button (primary, right-aligned within section)

**2. FormSection: Discount Ribbon**
- Text TextInput (label "Ribbon text", e.g. promotional message)
- Active toggle (label "Show on storefront")
- Save Button (primary, right-aligned within section)

**3. FormSection: New Collection**
- 4 ImageUploader slots in a 2×2 grid, gap 16px
- Each slot labeled "Image 1" through "Image 4"
- Section CTA TextInput (label "Right-side label", default "SOON")
- Save Button (primary, right-aligned within section)

**4. FormSection: Featured Products Block**
- Helper text: "The Products section on the home page shows the 4 most recent Active products by default."
- Override toggle (label "Manually select featured products")
- When toggled on: 4 product picker rows (Select component, populated from products list)
- Save Button (primary, right-aligned within section)

---

## Page: Shipping Cards (`/admin/shipping-cards`)

Uses AdminLayout. TopBar title: "Shipping Cards".

Manages the 4 cards shown on Home and All Products pages.

### Sections

**1. FormSection: Cards (×4)**
- Vertical stack of 4 sub-cards, gap 16px
- Each sub-card is a horizontal row, gap 16px, padding 16px, border 1px #e5e5e5:
  - Icon Select (Phosphor icon name, dropdown of allowed icons: package, money, headset, shield-check, truck, gift)
  - Title TextInput (e.g. "Ship It Free")
  - Description TextArea (e.g. "On all orders over $50")
  - Up / Down arrow buttons (right side) to reorder

**2. Footer Action Bar**
- Fixed bottom, same style as product edit page
- Save All Button (primary)

---

## Page: Footer Settings (`/admin/footer`)

Uses AdminLayout. TopBar title: "Footer".

Manages footer social media links and copyright.

### Sections

**1. FormSection: Social Media Links**
- 5 rows, one per platform
- Each row: Platform label (Body S, left) + URL TextInput (right) + Active toggle
- Platforms: Instagram, Pinterest, TikTok, X, YouTube

**2. FormSection: Copyright**
- Copyright text TextInput (default: "2025 MINNA. All rights reserved.")

**3. Footer Action Bar**
- Save All Button (primary)

---

## Page: Email Subscribers (`/admin/subscribers`)

Uses AdminLayout. TopBar title: "Email Subscribers".

Read-only list of submissions from the Save20Form on storefront.

### Sections (top to bottom)

**1. TableToolbar**
- Left: search input ("Search by email")
- Right: Export CSV Button (secondary)

**2. DataTable**
- Columns:
  - Email (Body S)
  - Subscribed At (Body S, formatted date)
  - Source (Body S, e.g. "Home page", "All products page")
  - Actions (Delete button opens ConfirmDialog)
- Pagination: 50 rows per page

---

## Routing Summary

| Path | Page |
|------|------|
| /admin/login | Login |
| /admin | Redirect → /admin/products |
| /admin/products | Products List |
| /admin/products/new | Product Create |
| /admin/products/:id/edit | Product Edit |
| /admin/categories | Categories |
| /admin/homepage | Homepage Content |
| /admin/shipping-cards | Shipping Cards |
| /admin/footer | Footer Settings |
| /admin/subscribers | Email Subscribers |

All routes under /admin (except /admin/login) require an authenticated admin session. Unauthenticated requests redirect to /admin/login.
