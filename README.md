# BookStore Frontend (Angular 17)

Standalone Angular 17.3 storefront and admin dashboard for the BookStore e-commerce platform.

## Prerequisites
- Node.js 18+ (`18.20.8`)
- Backend API running at `https://localhost:7161` (configured in `src/environments/environment.ts` and `environment.development.ts`)

## Getting Started
```bash
npm install
npm start          # Dev server at http://localhost:4200
```

## Build
```bash
npx ng build --configuration development   # Development build
npx ng build                               # Production build -> dist/book-store
```

## Project Structure (`src/app`)
- `core/` — API models, HTTP services (unwrapping the API envelope), signal-based `AuthService` & `CartService`, functional interceptors (`auth`, `error`), and route guards (`auth`, `admin`, `guest`).
- `shared/` — Reusable UI components (`book-card`, `star-rating`, `quantity-selector`, `pagination`, `loader`, `empty-state`) and pipes (`imageUrl`, `statusBadgeClass`).
- `layout/` — `StoreLayoutComponent` (responsive header, search, cart badge, user menu, footer) and `AdminLayoutComponent` (sidebar + topbar).
- `features/` — Lazy-loaded feature modules:
  - `home/` — Hero, category chips, featured picks, new arrivals, bestsellers.
  - `catalog/` — Filterable/sortable book list synced with URL query params, categories overview, book details with reader reviews and related titles.
  - `cart/` & `checkout/` — LocalStorage cart with free-shipping calculation (`$50+`), checkout (Cash on Delivery / demo Card), and order confirmation.
  - `auth/` — Login and registration with `returnUrl` support.
  - `account/` — Customer order history, order details with status timeline and cancellation, profile management.
  - `admin/` — Dashboard metrics, book CRUD with cover image upload (`/api/uploads/image`), inline category CRUD, order management, and customer directory.
  - `not-found/` — 404 fallback page.
