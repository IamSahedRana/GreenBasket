# GreenBasket (Client)

GreenBasket is a role-based grocery e-commerce web app where customers can browse local stores, shop products, place orders, and pay by cash on delivery or Stripe. Store managers and admins use dedicated dashboards to manage products, orders, stores, categories, and platform activity.

## Live URL
- TODO: add deployed client URL

## Features
### Public / customer
- Public home page with hero slider, categories, featured products, special offers, stores, why-choose-us, how-it-works, FAQ, and footer
- Shop page with search, category/price/stock/discount filters, sorting, pagination, and URL-synced filters
- Private product details page with quantity selector, add to cart, and related products
- Register (customer or store manager), login, Google sign-in, forgot/reset password
- Cart with quantity updates, remove/clear, totals, and store-conflict handling
- Checkout with delivery details, COD or Stripe payment, and clear totals before placing order
- Customer dashboard: overview, orders list/details, cancel pending orders, profile edit, AI shopping assistant

### Store manager
- Waiting-for-assignment state when no store is linked
- Dashboard overview with store stats/chart
- Product management (create, edit, delete, stock/status)
- Store order management with allowed status transitions
- Profile management

### Admin
- Dashboard overview with platform stats/charts
- Manager/store assignment management
- Category and store management
- Transactions list with filters
- Profile management

## Tech Stack
- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS 4, shadcn/ui (Base UI), Lucide icons, Motion
- TanStack Query, React Hook Form, Zod
- Better Auth client, Sonner toasts, Recharts

## NPM Packages
### Dependencies
- @base-ui/react
- @hookform/resolvers
- @tanstack/react-query
- better-auth
- class-variance-authority
- cn
- embla-carousel-autoplay
- embla-carousel-react
- lucide-react
- motion
- next
- next-themes
- react
- react-dom
- react-hook-form
- recharts
- sonner
- tw-animate-css
- zod

### Dev dependencies
- @tailwindcss/turbopack
- @types/node
- @types/react
- @types/react-dom
- babel-plugin-react-compiler
- eslint
- eslint-config-next
- shadcn
- tailwindcss
- typescript

## Environment Variables
Create `green-basket-client/.env.local` (see `.env.example`).

| Variable | Required | Description |
|---|---|---|
| `API_URL` | Yes | Server base URL used by Next.js rewrites/proxy (e.g. `http://localhost:5000`). |
| `NEXT_PUBLIC_APP_URL` | Optional | Public client URL (e.g. `http://localhost:3000`). |

## Local Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
3. Fill env values and make sure the server is running.
4. Start the dev server:
   ```bash
   npm run dev
   ```

## Scripts
- `npm run dev` - start Next.js dev server
- `npm run build` - build for production
- `npm run start` - start production server
- `npm run lint` - run ESLint

## Seeded Demo Accounts
Use the server seed scripts first (`green-basket-server`).

- Admin: email from server `ADMIN_EMAIL`, password from server `ADMIN_PASSWORD` (created by `npm run seed:admin`)
- Manager: `manager1@greenbasket.test` / `Manager@123`
- Manager: `manager2@greenbasket.test` / `Manager@123`
- Manager: `manager3@greenbasket.test` / `Manager@123`
- Customer: `customer@greenbasket.test` / `Customer@123`

## Deployment Notes
- Deploy as two Vercel projects: `green-basket-client` and `green-basket-server`.
- In the client, set `API_URL` to the deployed server URL. `next.config.ts` rewrites `/api/:path*` to `${API_URL}/api/:path*`.
- In Google OAuth, add the deployed client/server redirect URIs used by Better Auth (e.g. client app URL and server auth callback URL configured by `BETTER_AUTH_URL`).
- Configure Stripe webhook endpoint to `https://<your-server-domain>/api/payments/webhook`.
- Subscribe the Stripe webhook to: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`.
- Use Stripe test mode keys and USD prices.
