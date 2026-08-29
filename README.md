# Gaia Agro Industries — Admin Panel

Internal admin console for the Gaia Agro Industries storefront. It is a
**client-rendered Next.js 16 (App Router) single-page app** that talks to a
separate REST API over `fetch` with a bearer token. This repository contains
**only the admin frontend** — the API it consumes lives in its own service
(referred to here as *the backend*). The [Backend API contract](#backend-api-contract)
section below is the source of truth for that integration.

---

## Stack

| Concern            | Choice                                                            |
| ------------------ | ---------------------------------------------------------------- |
| Framework          | Next.js `16.3.1` (App Router, typed routes, Turbopack dev)       |
| Runtime            | React `19.2` (all pages are `"use client"`)                      |
| Language           | TypeScript `~5` (`strict`, `moduleResolution: bundler`)          |
| Styling            | Tailwind CSS `v4` (CSS-first `@theme`, no `tailwind.config.js`)  |
| Fonts              | `next/font/google` — Cormorant Garamond (display) + Inter (body) |
| Toasts             | `sonner`                                                         |
| Auth transport     | JWT in `localStorage`, sent as `Authorization: Bearer <token>`   |
| Node               | `>= 20` (developed on Node 24)                                   |

There is **no state library, no data-fetching library, and no test runner**.
Data fetching is hand-rolled in `useEffect` against a thin `apiFetch` wrapper.

---

## Quick start

```bash
# 1. install
npm install

# 2. point the app at your backend
echo 'NEXT_PUBLIC_API_URL=http://localhost:4000' > .env.local

# 3. run
npm run dev            # http://localhost:3000
```

You will land on `/login`. Authenticate with an admin account that exists in the
backend database (see [`POST /api/auth/login`](#auth)). On success the JWT is
stored in `localStorage` under the key `gaia-admin-token` and you are redirected
to `/dashboard`.

### Scripts

| Script          | Action                                          |
| --------------- | ----------------------------------------------- |
| `npm run dev`   | Start the dev server (Turbopack) on port `3000` |
| `npm run build` | Production build                                |
| `npm run start` | Serve the production build                      |
| `npm run lint`  | ESLint (`eslint-config-next` core-web-vitals + TS) |

A VS Code launch config (`.claude/launch.json`, git-ignored locally) runs dev on
port `3001` if you need the frontend and storefront side by side.

---

## Environment

| Variable              | Required | Default                 | Notes                                                                 |
| --------------------- | -------- | ----------------------- | -------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL` | yes\*    | `http://localhost:4000` | Base URL of the backend. **Inlined at build time** — rebuild to change. No trailing slash. |

\* The fallback only makes sense in local dev. Set it explicitly for every
deployed environment.

Because the value is `NEXT_PUBLIC_*`, it is baked into the client bundle at build
time and is **not** a runtime secret. The backend must send permissive CORS
headers for the admin origin (all requests are browser-originated cross-origin
calls with an `Authorization` header, so preflight `OPTIONS` must be handled).

---

## Architecture

### Rendering model

Every route is a Client Component. `app/page.tsx` is a bootstrap redirector:

```
/                       → reads gaia-admin-token → /dashboard or /login
/login                  → public; calls useAuth().login()
/dashboard/**           → guarded by app/dashboard/layout.tsx
```

There is **no SSR of authed data and no Next.js middleware**. Route protection is
purely client-side: `app/dashboard/layout.tsx` waits for the auth bootstrap, then
`router.replace("/login")` if there is no authenticated admin. Treat the backend
as the real security boundary — every `/api/*` route must enforce auth server-side.

### Auth flow (`lib/auth.tsx`)

`AuthProvider` (mounted in `app/providers.tsx`) owns auth state:

1. On mount, reads `gaia-admin-token` from `localStorage`.
2. If present, calls `GET /api/auth/me` to hydrate the current admin.
   - Non-OK response → token is discarded.
3. `login(email, password)` → `POST /api/auth/login`; on success persists the
   token, sets the admin, shows a toast, routes to `/dashboard`.
4. `logout()` clears the token and routes to `/login`.

There is **no token refresh and no expiry handling in the client**. When any
`apiFetch` call returns **HTTP 401**, `lib/api.ts` wipes the token and hard-nav's
to `/login` (`window.location.href`). Token lifetime is entirely the backend's
call.

### The API client (`lib/api.ts`)

```ts
apiFetch(path: string, options?: RequestInit): Promise<Response>
```

- Prefixes `path` with `NEXT_PUBLIC_API_URL`.
- Always sets `Content-Type: application/json` and, when a token exists,
  `Authorization: Bearer <token>`.
- Global side effect: **401 → clear token → redirect to `/login`**.
- Returns the raw `Response`; callers do their own `.ok` / `.json()` handling.

File uploads **bypass** this wrapper (`components/ImageInput.tsx`) and call
`fetch` directly with `FormData`, since they must not send a JSON content type.

---

## Project structure

```
app/
  layout.tsx              Root layout: fonts, <Providers>, metadata
  providers.tsx           <AuthProvider> + <Toaster>
  page.tsx                Token-based redirect to /dashboard or /login
  icon.tsx                Generated favicon (next/og ImageResponse)
  globals.css             Tailwind v4 @theme tokens (see Design system)
  login/page.tsx          Login form
  dashboard/
    layout.tsx            Client-side auth guard + <Sidebar> shell
    page.tsx              Overview: stat cards, recent orders, low-stock
    products/
      page.tsx            Product list + delete
      new/page.tsx        Create (wraps <ProductForm>)
      [id]/page.tsx       Edit (wraps <ProductForm>)
    categories/page.tsx   Inline CRUD table
    orders/
      page.tsx            Order list
      [id]/page.tsx       Order detail + status transitions
    customers/page.tsx    Read-only, client-side search
    coupons/page.tsx      Inline CRUD + active toggle
    analytics/page.tsx    Bar-chart summaries (pure CSS bars)
    settings/page.tsx     Key/value store settings form
components/
  Sidebar.tsx             Nav + current admin + sign out
  ProductForm.tsx         Shared create/edit form (slug autogen, dynamic "uses")
  ImageInput.tsx          URL input OR multipart upload, with preview
lib/
  api.ts                  apiFetch wrapper
  auth.tsx                AuthProvider / useAuth
```

### Path alias

`@/*` → repo root (e.g. `import { apiFetch } from "@/lib/api"`).

---

## Backend API contract

Base URL: `NEXT_PUBLIC_API_URL`. All paths below are relative to it.

**Conventions the frontend assumes**

- All endpoints except `POST /api/auth/login` require `Authorization: Bearer <token>`.
- Request bodies are JSON (`Content-Type: application/json`), except
  `POST /api/upload` which is `multipart/form-data`.
- Success responses are JSON. List endpoints return a **bare JSON array** (not
  wrapped in `{ data: [...] }`).
- On error the frontend reads `{ "error": "<message>" }` from the body and
  surfaces `error` to the user (falls back to a generic message if absent).
- **401** anywhere logs the user out. Use it only for auth failures.
- Monetary values are plain numbers in Ghanaian Cedi (₵). The UI formats them as
  `GH₵ 0.00`.
- IDs are opaque strings.

### Auth

| Method | Path             | Body                       | Response                                                        |
| ------ | ---------------- | -------------------------- | -------------------------------------------------------------- |
| `POST` | `/api/auth/login`| `{ email, password }`      | `200 { token: string, admin: { id, email, name } }` · `401 { error }` |
| `GET`  | `/api/auth/me`   | —                          | `200 { id, email, name }` · non-200 → token discarded          |

### Dashboard

| Method | Path                      | Response |
| ------ | ------------------------- | -------- |
| `GET`  | `/api/dashboard/stats`    | see below |
| `GET`  | `/api/dashboard/analytics`| see below |

```jsonc
// GET /api/dashboard/stats
{
  "totalProducts": 42,
  "totalOrders": 128,
  "totalRevenue": 15230.50,
  "ordersByStatus": { "PENDING": 4, "DELIVERED": 90, "...": 0 },
  "recentOrders": [
    { "id": "…", "fullName": "…", "totalAmount": 120.0, "status": "PENDING", "createdAt": "2026-08-20T10:00:00Z" }
  ],
  "lowStockProducts": [
    { "id": "…", "name": "…", "stockQty": 6 }
  ]
}
```

```jsonc
// GET /api/dashboard/analytics
{
  "revenueByMonth": { "2026-06": 4200.0, "2026-07": 5100.5 },   // keys "YYYY-MM"
  "ordersByMonth":  { "2026-06": 30,     "2026-07": 41 },
  "topProducts":    [ { "name": "…", "sold": 120, "image": "https://…" } ],
  "ordersByRegion": [ { "region": "Greater Accra", "orders": 60, "revenue": 8000.0 } ]
}
```

### Products

| Method   | Path                 | Body            | Response                          |
| -------- | -------------------- | --------------- | -------------------------------- |
| `GET`    | `/api/products`      | —               | `Product[]` (list shape)          |
| `POST`   | `/api/products`      | `ProductInput`  | created product · `4xx { error }` |
| `GET`    | `/api/products/:id`  | —               | `ProductInput` (full shape) · `404` |
| `PUT`    | `/api/products/:id`  | `ProductInput`  | updated product · `4xx { error }` |
| `DELETE` | `/api/products/:id`  | —               | `2xx` (body ignored)              |

```ts
// list item (GET /api/products)
{ id, name, slug, category, price: string, priceValue: number, inStock: boolean, stockQty: number, image: string }

// full record (GET /api/products/:id) and create/update body
ProductInput {
  id?: string
  name: string
  slug: string                 // UI autogenerates from name on create; editable
  category: string             // category *name*, not id
  tagline: string
  description: string
  uses: string[]               // sent already filtered of empty strings
  price: string                // display string, e.g. "GH₵ 25.00"
  priceValue: number           // numeric price, source of truth
  image: string                // URL
  bgImage: string              // URL
  inStock: boolean
  stockQty: number
}
```

### Categories

| Method   | Path                   | Body            | Response |
| -------- | ---------------------- | --------------- | -------- |
| `GET`    | `/api/categories`      | —               | `Category[]` |
| `POST`   | `/api/categories`      | `{ name }`      | created category · `4xx { error }` (e.g. duplicate) |
| `PUT`    | `/api/categories/:id`  | `{ name }`      | updated category · `4xx { error }` |
| `DELETE` | `/api/categories/:id`  | —               | `2xx`. Must **not** cascade-delete products. |

```ts
Category { id, name, slug, createdAt, _count: { products: number } }
```
`slug` is derived server-side. `ProductInput.category` references `name`, so
renaming a category should keep existing products consistent (or the backend
should reconcile).

### Orders

| Method  | Path                       | Body           | Response |
| ------- | -------------------------- | -------------- | -------- |
| `GET`   | `/api/orders`              | —              | `Order[]` (list shape) |
| `GET`   | `/api/orders/:id`          | —              | `OrderDetail` · `404` |
| `PATCH` | `/api/orders/:id/status`   | `{ status }`   | `{ status }` (at minimum) · `4xx { error }` |

```ts
// list item
Order { id, fullName, email, phone, totalAmount: number, status: OrderStatus,
        createdAt, _count: { items: number } }

// detail
OrderDetail {
  id, fullName, email, phone,
  address, city, region, notes: string | null,
  totalAmount: number, status: OrderStatus, createdAt,
  items: { id, quantity, unitPrice: number,
           product: { name, image, slug } }[]
}

type OrderStatus = "PENDING" | "CONFIRMED" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED"
```
The UI allows a transition to **any** status; enforce legal transitions and
side effects (stock, notifications) server-side.

### Customers

| Method | Path             | Response |
| ------ | ---------------- | -------- |
| `GET`  | `/api/customers` | `Customer[]` |

```ts
Customer { email, fullName, phone, city, region,
           orderCount: number, totalSpent: number, lastOrder: string /* ISO */ }
```
Derived/aggregated from orders (there is no customer-account concept). `email` is
the identity key. Search is done client-side, so return the full list.

### Coupons

| Method   | Path                | Body               | Response |
| -------- | ------------------- | ------------------ | -------- |
| `GET`    | `/api/coupons`      | —                  | `Coupon[]` |
| `POST`   | `/api/coupons`      | `CouponInput`      | created coupon · `4xx { error }` |
| `PUT`    | `/api/coupons/:id`  | `CouponInput` (+ `active` on toggle) | updated coupon · `4xx { error }` |
| `DELETE` | `/api/coupons/:id`  | —                  | `2xx` |

```ts
Coupon {
  id, code: string, type: "PERCENTAGE" | "FIXED", value: number,
  minOrder: number, maxUses: number | null, usedCount: number,
  active: boolean, expiresAt: string | null, createdAt: string
}

// create body
CouponInput {
  code: string            // UI upper-cases it
  type: "PERCENTAGE" | "FIXED"
  value: number           // percent (0–100) or cedi amount
  minOrder: number        // 0 = no minimum
  maxUses: number | null  // null = unlimited
  expiresAt: string | null // "YYYY-MM-DD" or null
}
```
The "activate/deactivate" toggle sends a **full `PUT`** with the whole coupon
object and `active` flipped. Expiry is presentational-only in the client
(`expiresAt < now` renders as "Expired"); the backend must reject expired /
exhausted coupons at redemption time.

### Settings

| Method | Path            | Body                     | Response |
| ------ | --------------- | ------------------------ | -------- |
| `GET`  | `/api/settings` | —                        | `Record<string, string>` |
| `PUT`  | `/api/settings` | `Record<string, string>` | `2xx` |

Free-form key/value store. Keys the UI reads/writes: `storeName`, `storeEmail`,
`storePhone`, `storeAddress`, `currency`, `shippingFee`, `freeShippingMin`,
`lowStockThreshold`, `momoNumber`, `momoName`, `instagram`, `facebook`,
`twitter`, `whatsapp`. All values are stored and sent as strings. `PUT` replaces
the provided keys (send the full map).

### Upload

| Method | Path          | Body                                   | Response |
| ------ | ------------- | -------------------------------------- | -------- |
| `POST` | `/api/upload` | `multipart/form-data`, field `image`   | `{ url: string }` · non-200 → client alerts "Failed to upload image" |

Accepted types: `image/jpeg`, `image/png`, `image/webp`, `image/gif`. Client
soft-limits to ~5 MB (enforce server-side). Returned `url` is stored verbatim on
the product. If uploads return an `images.unsplash.com`-style external host, add
it to `next.config.ts → images.remotePatterns` (only `images.unsplash.com` is
allowed today; note the product/order tables use plain `<img>`, not
`next/image`).

---

## Design system

Tailwind v4, configured entirely in `app/globals.css` via `@theme`. No JS config
file. Palette (each exposes `50–400/600` steps):

| Token family | Role                              |
| ------------ | -------------------------------- |
| `cream-*`    | Page background, surfaces, borders |
| `olive-*`    | Primary accent, links, active nav |
| `forest-*`   | CTAs, sidebar, brand mark         |
| `bark-*`     | Text (`bark-600` headings → `bark-300` muted) |

- Display type: `--font-serif` (Cormorant Garamond) — applied to all `h1`–`h6`.
- Body type: `--font-sans` (Inter).
- The **orders** pages (`orders/page.tsx`, `orders/[id]/page.tsx`) still use the
  stock gray/amber/blue Tailwind palette and are the odd ones out — port them to
  the `cream/olive/forest/bark` tokens when touched.

---

## Deployment

Standard Next.js build. On Vercel:

1. Set `NEXT_PUBLIC_API_URL` for each environment (Production / Preview) **before**
   building — it is compile-time.
2. `npm run build` → `npm run start`, or the zero-config Vercel Next.js preset.
3. Ensure the backend's CORS allowlist includes the deployed admin origin(s),
   including preview URLs if you rely on them.

No server env vars, no serverless functions, no database connection from this
app.

---

## Conventions & gotchas

- **All data fetching is `useEffect` + `apiFetch`.** No caching, no revalidation,
  no optimistic UI beyond local `setState`. After a mutation, pages either
  refetch or splice local state.
- **`confirm()` / `alert()` are used** for delete confirmations and upload
  errors. Keep that in mind for automated/browser testing.
- **Auth is client-only.** Never treat a route guard here as a security control.
- **`AGENTS.md` header block**: `next dev` regenerates a instructions block in
  `AGENTS.md` (via `node_modules/next/dist/server/lib/generate-agent-files.js`).
  If it shows up as an uncommitted change, commit it with your work rather than
  reverting — it just gets recreated.
- **Typed routes**: `LayoutProps<"/">` and friends are generated by Next 16. Run
  `npm run dev` or `npm run build` at least once after pulling so
  `.next/types` exists, or TS will complain.
- Commit style in this repo: `feat: short description`, staged per feature.
