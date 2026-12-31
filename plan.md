# KalaConnect — Project Plan (`plan.md`)

**Tagline:** *Connect, Explore and Celebrate Art and Culture.*
**Flow:** Flow 1 — E-commerce Website (adapted for KalaConnect)
**Stack:** React (Vite + Tailwind + shadcn/ui) · Express · Prisma (SQLite) · Zod · bcrypt + JWT httpOnly Cookies · Vitest + Supertest
**Duration:** 15 weeks (3 hours/week)

---

## 1. Overview

KalaConnect is a full-stack e-commerce marketplace for handcrafted artworks, traditional crafts, art prints, pottery, textiles, and art kits. Users can browse, search, filter, and sort artworks, inspect product details, register/login securely, manage a persistent database shopping cart, complete a 3-step checkout with atomic stock deduction, and view order history. Admins can create, update, and delete products.

---

## 2. Pages & UI Types

| Route | Page | UI Type | Access | Milestone |
| --- | --- | --- | --- | --- |
| `/` | Home | Landing | Public | MVP (Wk 3–5) |
| `/products` | Artwork / Product List | Listing (search, filter, sort, paginate) | Public | MVP (Wk 4–7) |
| `/products/:id` | Artwork / Product Detail | Detail | Public | MVP (Wk 5–6) |
| `/login` | Login / Register | Form | Public | MVP (Wk 5, 9) |
| `/cart` | Shopping Cart | Listing + Summary | Logged-in | MVP (Wk 5 placeholder, Wk 11 DB) |
| `/checkout` | 3-Step Checkout | Multi-step Form | Logged-in | MVP (Wk 12) |
| `/orders` | Order History (+ Confirmation) | Listing / Detail | Logged-in | MVP (Wk 12) |
| `/admin/products` | Manage Artworks / Products | Dashboard + Form | Admin only | MVP (Wk 8 CRUD, Wk 10 auth) |
| `*` | Not Found | Utility | Public | MVP (Wk 5) |

---

## 3. Wireframes

### A. Artwork / Product List (`/products`)

```text
+------------------------------------------------------------------+
| [KalaConnect]  Home  Artworks  Orders  Cart(2)  [Login] [DB OK]  |
+------------------------------------------------------------------+
|  Search artworks... [________________]  Category [All v]         |
|  Sort by [Newest v]                                              |
+------------------------------------------------------------------+
| +---------------+  +---------------+  +---------------+  +-----+ |
| |   [Image]     |  |   [Image]     |  |   [Image]     |  | ... | |
| | Madhubani Art |  | Clay Vase     |  | Silk Scarf    |  |     | |
| | [Painting]    |  | [Pottery]     |  | [Textile]     |  |     | |
| | Rs. 1,200     |  | Rs. 850       |  | Rs. 2,100     |  |     | |
| | [Quick][+Cart]|  | [Quick][+Cart]|  | [Quick][+Cart]|  |     | |
| +---------------+  +---------------+  +---------------+  +-----+ |
|                    [ < Previous ]  Page 1 of 3  [ Next > ]       |
+------------------------------------------------------------------+
```

### B. Artwork / Product Detail (`/products/:id`)

```text
+------------------------------------------------------------------+
| [KalaConnect]  Home  Artworks  Orders  Cart(2)  [User] [Logout]  |
+------------------------------------------------------------------+
|  < Back to Artworks                                              |
|  +-----------------------+  +----------------------------------+ |
|  |                       |  | Madhubani Peacock Painting       | |
|  |     [Large Image]     |  | Badge: [Painting]                | |
|  |                       |  | Price: Rs. 1,200                 | |
|  |                       |  | Stock: 4 available               | |
|  |                       |  | Description: Hand-painted folk   | |
|  |                       |  | art on handmade paper...         | |
|  |                       |  | Qty: [ - ] 1 [ + ]               | |
|  |                       |  | [ Add to Cart ]                  | |
|  +-----------------------+  +----------------------------------+ |
+------------------------------------------------------------------+
```

### C. 3-Step Checkout (`/checkout`)

```text
+------------------------------------------------------------------+
|  (1) Address  --->  (2) Payment (Mock)  --->  (3) Review & Place |
+------------------------------------------------------------------+
|  [Step 1] Full Name, Phone, Street Address, City, PIN Code       |
|  [Step 2] Mock Card Name, Mock Number, Expiry (no real payments) |
|  [Step 3] Items + qty + unit price | Subtotal + 5% Tax = Total   |
|                                                                  |
|  [ Back ]                                     [ Place Order ]    |
+------------------------------------------------------------------+
```

---

## 4. Entity-Relationship Diagram (ERD — 5 MVP Tables)

Wishlist and Review are intentionally excluded from the MVP and kept as Stretch features.

```mermaid
erDiagram
    USER ||--o{ CART_ITEM : "has"
    USER ||--o{ ORDER : "places"
    PRODUCT ||--o{ CART_ITEM : "added to"
    PRODUCT ||--o{ ORDER_ITEM : "referenced in"
    ORDER ||--|{ ORDER_ITEM : "contains"

    USER {
        int id PK
        string name
        string email UK
        string passwordHash
        string role "USER | ADMIN"
        datetime createdAt
    }

    PRODUCT {
        int id PK
        string name
        string slug UK
        string description
        float price
        int stock
        string category
        string imageUrl
        datetime createdAt
    }

    CART_ITEM {
        int id PK
        int userId FK "unique with productId"
        int productId FK "unique with userId"
        int quantity
    }

    ORDER {
        int id PK
        int userId FK
        float total
        string status "PENDING | CONFIRMED"
        string address
        datetime createdAt
    }

    ORDER_ITEM {
        int id PK
        int orderId FK
        int productId FK
        int quantity
        float priceAtPurchase
    }
```

---

## 5. API Endpoint Table

| Group | Method | Path | Login Needed | Request Body / Query | Response |
| --- | --- | --- | --- | --- | --- |
| Health | `GET` | `/api/health` | Public | — | `200` `{ ok: true, db: "connected" }` |
| Auth | `POST` | `/api/auth/register` | Public | `{ name, email, password }` | `201` user (no `passwordHash`) + cookie |
| Auth | `POST` | `/api/auth/login` | Public | `{ email, password }` | `200` user + httpOnly JWT cookie / `401` |
| Auth | `POST` | `/api/auth/logout` | Public | — | `200` clears JWT cookie |
| Auth | `GET` | `/api/auth/me` | Logged-in | — | `200` current user / `401` |
| Products | `GET` | `/api/products` | Public | `?q=&category=&sort=&page=&limit=` | `200` `{ items, total, page, pages }` |
| Products | `GET` | `/api/products/:id` | Public | — | `200` product / `404` |
| Products | `POST` | `/api/products` | Admin | `{ name, slug, description, price, stock, category, imageUrl }` | `201` created product / `400`, `401`, `403` |
| Products | `PATCH` | `/api/products/:id` | Admin | Partial product fields | `200` updated product / `400`, `401`, `403`, `404` |
| Products | `DELETE` | `/api/products/:id` | Admin | — | `204` No Content / `401`, `403`, `404` |
| Cart | `GET` | `/api/cart` | Logged-in | — | `200` user's cart items with product details |
| Cart | `POST` | `/api/cart` | Logged-in | `{ productId, quantity }` | `201` / `200` cart item / `400`, `409` (over stock) |
| Cart | `PATCH` | `/api/cart/:productId` | Logged-in | `{ quantity }` (`>= 1`) | `200` updated item / `400`, `404`, `409` |
| Cart | `DELETE` | `/api/cart/:productId` | Logged-in | — | `204` No Content / `404` |
| Orders | `POST` | `/api/orders` | Logged-in | `{ address }` (mock payment validated in UI) | `201` order + items / `400`, `409` (low stock) |
| Orders | `GET` | `/api/orders` | Logged-in | — | `200` current user's orders + items |

---

## 6. Key Design & Integrity Decisions

1. **Preventing negative stock:** `POST /api/orders` runs inside `prisma.$transaction`. It reads the user's cart, checks stock for each product, decrements stock, creates `Order` and `OrderItem` rows, and clears the cart atomically. If any item lacks sufficient stock, the transaction rolls back and returns HTTP `409`.
2. **Price changes after ordering:** `OrderItem.priceAtPurchase` stores a snapshot of the product's price at checkout time. The server always computes order totals from database product prices (never trusting client-sent prices or totals).
3. **Cart ownership & persistence (MVP):** MVP uses a database-backed cart for logged-in users (`CART_ITEM` unique on `(userId, productId)`). Guest carts are deferred out of MVP scope to keep complexity manageable within 15 weeks.
4. **Authentication & Authorization:** Passwords are hashed with `bcrypt` and never returned in API responses. JWTs are stored in `httpOnly` cookies (`credentials: true` in CORS and `credentials: 'include'` in client fetch). Product write routes require both `requireAuth` (`401`) and `requireAdmin` (`403`).
5. **Input Validation & Security:** All write routes validate payloads with Zod and return `400` field errors. Query parameters (`page`, `limit`, `sort`) are validated with safe defaults. Hardening (Wk 13) adds `helmet()`, strict CORS from `.env`, rate limiting on `/api/auth/*`, and global error middleware without stack traces.

---

## 7. MVP vs Stretch Scope

| MVP (Required — Weeks 1–14) | Stretch (Optional — only after Wk 12 complete) |
| --- | --- |
| Product list with server-side search, category filter, sort, pagination | Wishlist |
| Product detail page with stock count & Quick View dialog | Product reviews & ratings |
| Register / Login / Logout with bcrypt + httpOnly JWT cookie | Multer image upload for artwork photos |
| Admin-only Product CRUD with Zod validation | 3D artwork / craft preview |
| Database-backed Cart (per user, survives refresh/login) | Art classes / workshops booking (`Classes` link) |
| 3-step Checkout inside `prisma.$transaction` (mock payment) | Artist/seller multi-vendor profiles |
| Order confirmation & Order History | `/api/stats` admin analytics dashboard |
| Vitest + Supertest tests (8+ tests incl. 400, 401, 403, 409) & README | Free cloud deployment (Vercel / Render / Neon) |

---

## 8. 15-Week Build Order

| Week | Focus | Deliverable / Gate |
| --- | --- | --- |
| 1 | Setup & Monorepo | `client/` + `server/`, `GET /api/health`, API status badge, rules |
| 2 | Planning | `plan.md` (pages, wireframes, ERD, API table, MVP vs Stretch) |
| 3 | React & Tailwind | `Navbar`, `Footer`, `Layout`, `ProductCard`, temp `GET /api/products` |
| 4 | shadcn/ui & MCP | API fetch (`useEffect`), loading/error states, client filter, Quick View |
| 5 | Routing & Forms | React Router pages, `GET /api/products/:id`, form validation, **Gate 1 (`v1-frontend`)** |
| 6 | Prisma & Seed | SQLite + `Product` model, 12+ KalaConnect seed items, DB health check |
| 7 | Query APIs | Server-side `?q=&category=&sort=&page=&limit=`, debounced search & pagination |
| 8 | CRUD & Zod | `POST`/`PATCH`/`DELETE /api/products`, `/admin/products` UI, **Gate 2 (Mid-Term)** |
| 9 | Auth | `User` model, bcrypt + JWT cookies, `AuthContext`, `ProtectedRoute` |
| 10 | AuthZ & Relations | `requireAuth`, `requireAdmin`, `CartItem`, `Order`, `OrderItem` migrations |
| 11 | Core Feature I | Database-backed Cart vertical slice (`GET`/`POST`/`PATCH`/`DELETE /api/cart`) |
| 12 | Core Feature II | 3-step Checkout + transactional `POST /api/orders`, Order History, **Gate 3 (`v2-mvp`)** |
| 13 | Hardening & Polish | Error handler, `helmet`, rate limit, ErrorBoundary, skeletons, toasts, dark mode |
| 14 | Testing & Docs | Vitest + Supertest tests (separate `.env.test` DB), audit, `README.md`, **Gate 4** |
| 15 | Showcase & Viva | Fresh-clone test, 3-minute demo video, 5 slides, live demo & viva |

---

## 9. Week 1 Alignment Checklist (Before Coding Week 3)

- [ ] Confirm `PORT=5000` in `.env` matches `client/src/App.jsx` (currently `server/server.js` falls back to `5001`).
- [ ] Add `.env.example` (dummy values only) and `project-brief.md` if not yet created.
- [ ] Align `server/package.json` `"main"` field (`server.js` vs `src/index.js` when restructuring).
- [ ] Update navbar links from `Home / Classes / About` to match the E-commerce flow (`Home / Artworks / Cart / Orders / Login`).
