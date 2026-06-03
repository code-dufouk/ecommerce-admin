# React Component Descriptions — MINNA Ecommerce

Generated from Framer XML. Use as prompt context for Lovable or any React AI builder.

---

## Global Styles

### Colors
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
| Heading 1 | 56px | SemiBold |
| Heading 2 | 48px | SemiBold |
| Heading 3 | 40px | SemiBold |
| Heading 4 | 32px | SemiBold |
| Heading 5 | 24px | Medium |
| Heading 6 | 20px | Medium |
| Subtitle | 20px | Regular |
| Body M | 16px | Regular, letter-spacing -0.02em |
| Body S | 14px | Regular |
| Button | 14px | Medium, center-aligned |

---

## Reusable Components

### DiscountRibbon
- Full-width horizontal strip
- Centered content, padding 8px top/bottom
- Max width 1360px inner container

### BreadcrumbContainer
- Full-width, max 1360px
- Two breadcrumb labels: category name → "Product details"
- Two variants used: standard and product-detail style

### ProductCard
- Width ~298px, height fit-content
- Product image (top)
- Product name (Body S or similar)
- Price in orange (#fa5d42)
- Whole card links to /frameship/:slug
- Shopify variant data attached (color, size options)

### ProductsTitle
- Full-width horizontal row, space-between
- Left: section title (Heading 4 or 5)
- Right: "See all" or custom CTA link

### ShippingCard (×4 instances per page)
- Icon (Phosphor icon) + title + description
- Icons: package, money, headset, shield-check
- 4-col grid layout, min col width 50px

### Save20Form (Subscription)
- Light bg (#f5f5f5) section
- Padding 32px top, 80px bottom
- Email subscription form centered, max 1360px
- Heading + input + submit button

### Button
- Fit-content width
- Variant with black bg, white text
- Links to a page path

### SMIcon
- Social media icon button
- Props: platform name (instagram/pinterest/tiktok/x logo/youtube), link URL
- Used in Footer

### Cart
- Cart icon with item count badge
- Lives in Header top-right

---

## Header Component

Height: 88px, white background, full width (1440px desktop)

### Layout (Desktop — Collapsed)
Three zones in a horizontal row, max 1360px container, padding 24px top/bottom:

**Left — Navigation Menu**
- List menu (hamburger/dropdown component)
- "Women" text link → /women (Body S)
- "Men" text link → /men (Body S)

**Center — Logo**
- SVG logo image, 128px wide, aspect ratio 3.2
- Links to /

**Right — Actions**
- Search icon button (20px icon, black)
- Cart component (icon + badge)

### Variants
- DesktopCollapsed (primary, 1440px)
- TabletCollapsed (810px)
- MobileCollapsed (375px)
- DesktopExpanded (1440px — menu open state)
- TabletExpanded (810px — menu open state)
- MobileExpanded (375px — menu open state)

---

## Footer Component

Background: black (#000000), full width (1440px desktop)
Padding: 40px top, 24px bottom

### Layout (Desktop)
All elements absolutely positioned, centered:

1. **Logo** — SVG (white version), 128px wide, 40px tall, links to /
2. **Social Media Row** — horizontal stack, gap 16px, centered
   - Instagram → https://www.instagram.com/ulvin.omarov/
   - Pinterest → https://www.pinterest.com/
   - TikTok → https://www.tiktok.com/
   - X (Twitter) → https://x.com/UlvinOmarov
   - YouTube → https://www.youtube.com/
3. **Copyright** — horizontal row, icon + text
   - Copyright Phosphor icon, color #696969
   - "2025 MINNA. All rights reserved." (Body M)

### Variants
- Desktop (1440px)
- Tablet (810px)
- Phone (390px)

---

## Page: Home (`/`)

Background: white. Layout: vertical stack, center-aligned.

### Sections (top to bottom)

**1. Hero Banner**
- Full width, height 600px, max-width 1360px
- Large hero background image
- Border radius 2px

**2. Discount Ribbon**
- Full width strip
- Padding 16px top

**3. Products Section**
- ProductsTitle: "Products" (left) + "See all" link (right)
- 4-column product grid, gap 8px, min col width 152px
  - 1× ProductCard (Pink/Green/Yellow jacket, $108, 6 sizes)
  - Spinner overlay at bottom center
- "See all products" Button → /all-products, black bg

**4. New Collection**
- ProductsTitle: "New collection" (left) + "SOON" (right)
- 4 equal-width images side by side, each 600px tall
  - 4 fashion editorial photos

**5. Shipping Cards**
- 4-col grid, gap 24px, padding 48px top/bottom
- Ship It Free, Money-Back Guarantee, 24/7 Customer Support, Safe Checkout

**6. Subscription Form**
- Background: #f5f5f5
- Save20Form component, centered, max 1360px

---

## Page: All Products (`/all-products`)

Background: white. Layout: vertical stack, center-aligned.

### Sections (top to bottom)

**1. Discount Ribbon**
- Full width, padding 8px top/bottom

**2. Breadcrumb**
- BreadcrumbContainer: "All products" → "Product details"

**3. Page Title**
- "All products" — Heading 4, full width, max 1360px
- Padding 48px top, 24px bottom

**4. Products Grid**
- 4-col grid, gap 8px, min col width 152px, max 1360px
- 1× ProductCard (Pink/Green/Yellow jacket, $108)
- Spinner overlay

**5. Shipping Cards**
- Same 4-card grid as Home page
- Padding 48px top/bottom

**6. Subscription Form**
- Background: #f5f5f5
- Save20Form, centered, max 1360px

---

## Page: Women (`/women`)

Background: white. Identical structure to All Products with these differences:
- Breadcrumb label: "Women" → "Product details"
- Page title: "Women collection" — Heading 4
- ProductCard: "Young Woman in Sophisticated Outfit", $79, single variant

---

## Page: Men (`/men`)

Background: white. Identical structure to All Products with these differences:
- Breadcrumb label: "Men" → "Product details"
- Page title: "Men collection" — Heading 4
- ProductCard: "Minimalist Fashion Outfit", $518, Slate Grey/Creamie colors, sizes 41–45

---

## Page: Product Detail (`/frameship/:slug`)

Background: white. Layout: vertical stack, center-aligned.

### Sections (top to bottom)

**1. Breadcrumb**
- BreadcrumbContainer: "All products" → "Product details"

**2. Product Page (2-column layout)**
Horizontal stack, gap 40px, padding 40px, max 1360px

**Left Column — Images (sticky, top: 40px)**
- ImageGallery component (thumbnail + main image)
- Discount ad banner image (full width, 117px tall, aspect ratio 6.325)

**Right Column — Product Details (max 500px)**

- Category tag: "Women's button-ups" (Body M)
- Product title: Heading 4
- Price row:
  - Current price — orange (#fa5d42)
  - Compare-at price — strikethrough, grey (#696969), hidden if zero
- Inventory label (in-stock/out-of-stock indicator)
- Divider (light grey, 1px)
- Variant selector buttons (COLOR: Pink/Green/Yellow, SIZE: 40–45)
- Divider
- Quantity + Add to Cart row:
  - Quantity input: subtract button | number input (80px) | add button
  - All bordered (1px solid black, border-radius 2px)
  - Add to Cart button (full remaining width, border-radius 2px) — opens cart on click
- Divider
- Delivery info:
  - Package icon (green #027d48) + "Estimated Delivery: Within 3 days" (Body S)
  - Calendar icon (green #027d48) + "Delivery date: January 7-11" (Body S)
- Description section:
  - "Description" label (Subtitle)
  - Content text (Inter Regular)
- Returns section:
  - "Returns" label (Subtitle)
  - "Free standard shipping on orders $50+ and free 60-day returns for Minna Members." (Body S)

**3. Discount Ribbon**
- Full width strip

**4. Maybe You Like Section**
- ProductsTitle: "Maybe you like" + "See all" link
- 4-col product grid, gap 8px, max 1360px
  - 1× ProductCard (Woman in Fashionable Attire, $78, Mood Indigo, S/M/L)
  - Spinner overlay

**5. Subscription Form**
- Background: #f5f5f5
- Save20Form, centered, max 1360px
