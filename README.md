# GreenBasket

A modern, full-stack grocery e-commerce platform built with Next.js and Express. GreenBasket brings fresh-market shopping online with role-based dashboards, secure Stripe checkout, real-time cart management, and an AI shopping assistant.

![GreenBasket home page preview](./preview/Home-GreenBasket.png)

## Live Site

- **Client:** _Add deployed client URL_
- **Server API:** _Add deployed server URL_
- **Server Repo:** [GreenBasketServer](https://github.com/IamSahedRana/GreenBasketServer)

## Features

### Customer
- Browse products with search, category/store filters, price range, stock/discount filters, sorting, and pagination
- Product details page with related products and quantity selection
- Single-store cart with quantity controls, stock validation, and store-conflict handling
- Checkout with Cash on Delivery or Stripe Checkout
- Order history, order details, status timeline, and pending/confirmed cancellation
- Customer dashboard with spending stats, charts, and recent orders
- Floating AI shopping assistant for product discovery and grocery help

### Store Manager
- Dedicated store dashboard with sales and order stats
- Product management (create, edit, soft delete, stock/pricing/discount)
- Store order management with status transitions
- Store profile view

### Admin
- Platform overview with revenue/orders charts and key metrics
- Manager management (view, activate/deactivate, unassigned filter)
- Store management (create, update, assign manager)
- Category management (create, update, delete)
- Transaction history with status and search filters

### Platform & UX
- Authentication with Better Auth (email/password + optional Google sign-in)
- Role-based access control (customer, manager, admin)
- Protected routes with session-aware redirects
- Stripe webhook-confirmed payments (webhook is source of truth)
- Responsive UI with loading skeletons, empty states, error states, and toast feedback
- Branded 404/error pages and polished dashboard layouts

## Tech Stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS v4, shadcn/ui (Base UI), tw-animate-css
- **Data & Forms:** TanStack Query, React Hook Form, Zod
- **Auth:** Better Auth (client)
- **Charts:** Recharts
- **UI/UX:** Lucide icons, Sonner toasts, Embla carousel, next-themes, Motion
- **Payments:** Stripe Checkout (via server API)

## NPM Packages

### Dependencies
- `next`, `react`, `react-dom`
- `better-auth`
- `@tanstack/react-query`
- `react-hook-form`, `@hookform/resolvers`, `zod`
- `tailwindcss`, `@tailwindcss/turbopack`, `tw-animate-css`
- `shadcn`, `@base-ui/react`, `class-variance-authority`, `cn`
- `lucide-react`, `sonner`, `next-themes`, `motion`
- `embla-carousel-react`, `embla-carousel-autoplay`
- `recharts`

### Dev Dependencies
- `typescript`, `@types/node`, `@types/react`, `@types/react-dom`
- `eslint`, `eslint-config-next`
- `babel-plugin-react-compiler`

## Project Structure

```text
src/
  app/
    (site)/          # Public pages (home, shop)
    (auth)/          # Login, register, forgot/reset password
    dashboard/       # Customer dashboard
    manager/         # Manager dashboard
    admin/           # Admin dashboard
    payment/         # Payment success/fail/cancel pages
    api/             # Auth/API route handlers used by the client
  components/
    ui/              # shadcn/ui components
    layout/          # Navbar, footer, dashboard layout pieces
    home/            # Home page sections
    product/         # Product cards/details
    shop/            # Shop filters/listing
    dashboard/       # Shared dashboard components
    ai/              # AI assistant UI
  hooks/             # Reusable hooks
  lib/               # API client, auth client, formatters, helpers
  types/             # Shared TypeScript types
  proxy.ts           # Route protection (session cookie redirect)
```

## Environment Variables

Create `green-basket-client/.env.local` (see `.env.example`).

| Variable | Required | Description |
|---|---|---|
| `API_URL` | Yes | Base URL of the GreenBasket server (e.g. `http://localhost:5000`). |
| `NEXT_PUBLIC_APP_URL` | Yes | Public URL of this client app (e.g. `http://localhost:3000`). |

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create your local env file:
   ```bash
   cp .env.example .env.local
   ```
3. Fill in the values in `.env.local`.
4. Make sure the [GreenBasket server](https://github.com/IamSahedRana/GreenBasketServer) is running.
5. Start the development server:
   ```bash
   npm run dev
   ```
6. Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` - start the Next.js dev server
- `npm run build` - create a production build
- `npm run start` - run the production server
- `npm run lint` - run ESLint

## Routes

### Public
- `/` - Home
- `/shop` - Product listing with filters
- `/login`, `/register`, `/forgot-password`, `/reset-password`

### Customer (signed in)
- `/products/[id]`
- `/dashboard`
- `/dashboard/cart`
- `/dashboard/checkout`
- `/dashboard/orders`
- `/dashboard/orders/[id]`
- `/dashboard/profile`

### Manager
- `/manager`
- `/manager/products`
- `/manager/products/new`
- `/manager/products/[id]/edit`
- `/manager/orders`
- `/manager/profile`

### Admin
- `/admin`
- `/admin/managers`
- `/admin/stores`
- `/admin/categories`
- `/admin/transactions`
- `/admin/profile`

### Payment
- `/payment/success`
- `/payment/fail`
- `/payment/cancel`

## Deployment Notes

- Deploy the client and server as separate projects.
- Set `API_URL` to the deployed server URL and `NEXT_PUBLIC_APP_URL` to the deployed client URL.
- The client rewrites `/api/:path*` to the server API, so auth cookies stay first-party on the client domain.
- Google OAuth redirect URI should match the deployed client: `https://<your-client-domain>/api/auth/callback/google`.
- For card payments, configure Stripe keys/webhook on the server (see server README).

## License

This project is part of the GreenBasket portfolio project.
