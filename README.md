# NewsWire — Full-Stack News Website with Admin Panel

A production-ready, modern news platform built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, **Prisma**, **PostgreSQL (Neon)** and **NextAuth**. It includes a public reader-facing site and a protected admin dashboard with full CRUD, role-based access control, image uploads, search, dark mode, and SEO.

## Features

### Public site
- **Home** — featured hero, latest news, trending sidebar, categories grid, search bar
- **Article page** (`/news/[slug]`) — full rich-text article, author info, category, date, view counter, related articles, JSON-LD structured data
- **Category pages** (`/category/[slug]`) with pagination
- **Search** (`/search`) across titles, excerpts and content
- **About** and **Contact** (with validated contact form)
- Dark mode, mobile responsive, loading skeletons, error boundaries

### Admin dashboard (`/admin`, ADMIN only)
- **Stats** — total news, categories, users, total views
- **News CRUD** — rich-text editor, auto-generated slug, excerpt, featured image upload, category, publish/draft toggle, paginated list
- **Category CRUD** — inline create/edit/delete (guards against deleting categories in use)
- **User management** — list users, change roles (ADMIN/USER), delete

### Auth & security
- Email/password auth via **NextAuth** (CredentialsProvider, JWT sessions)
- Passwords hashed with **bcrypt**
- Role-based access control; admin routes & server actions verify `ADMIN` role
- Zod validation on every API route, server action and form

### API (REST)
| Method | Route | Access |
| --- | --- | --- |
| GET | `/api/news` | public (paginated, published) |
| POST | `/api/news` | admin |
| GET/PUT/DELETE | `/api/news/[id]` | GET public / write admin |
| GET | `/api/categories` | public |
| POST | `/api/categories` | admin |
| PUT/DELETE | `/api/categories/[id]` | admin |
| PATCH/DELETE | `/api/users/[id]` | admin |
| POST | `/api/register` | public |
| POST | `/api/upload` | admin |

### SEO
- Dynamic per-page metadata + Open Graph tags
- `sitemap.xml` and `robots.txt` generated from the database
- JSON-LD structured data on articles

## Tech Stack
Next.js 15 · React 19 · TypeScript · Tailwind CSS v4 · Prisma 6 · PostgreSQL (Neon) · NextAuth 4 · React Hook Form · Zod · bcryptjs · lucide-react · next-themes

## Project Structure
```
prisma/
  schema.prisma        # User, Category, News models + Role enum
  seed.ts              # Seeds admin user, categories, sample articles
  migrations/          # SQL migrations
src/
  app/
    (public)/          # Public layout + pages (home, news, category, search, about, contact)
    admin/             # Protected dashboard (news, categories, users)
    api/               # REST endpoints
    login/ register/   # Auth pages
    sitemap.ts robots.ts
  components/          # UI + admin components
  lib/
    auth.ts            # NextAuth config + helpers (getCurrentUser, requireAdmin)
    prisma.ts          # Prisma singleton
    data.ts            # Reusable queries
    validations.ts     # Zod schemas
    actions/           # Server actions (news, categories, users)
```

## Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
Copy the example file and fill in your values:
```bash
cp .env.example .env
```
| Variable | Description |
| --- | --- |
| `DATABASE_URL` | Neon PostgreSQL connection string (`?sslmode=require`) |
| `NEXTAUTH_SECRET` | Random string — generate with `openssl rand -base64 32` |
| `NEXTAUTH_URL` | Base URL of the app (e.g. `http://localhost:3000`) |
| `NEXT_PUBLIC_SITE_URL` | Public site URL (used for SEO/sitemap) |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` / `SEED_ADMIN_NAME` | Default admin account created by the seed |

### 3. Set up the database
```bash
npx prisma migrate deploy   # apply migrations
npx prisma db seed          # create admin + sample content
```
For local schema changes during development use `npx prisma migrate dev`.

### 4. Run
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

### Default admin credentials (from seed)
```
Email:    admin@example.com
Password: Admin123!
```
Sign in at `/login`, then visit `/admin`.

## Scripts
| Script | Description |
| --- | --- |
| `npm run dev` | Start dev server |
| `npm run build` | Generate Prisma client + production build |
| `npm run start` | Start production server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm run db:migrate` | `prisma migrate deploy` |
| `npm run db:seed` | Run the seed script |

## Deployment (Vercel + Neon)
1. Create a Neon Postgres database and copy the connection string.
2. Push this repo to GitHub and import it in Vercel.
3. Set the environment variables above in the Vercel project settings.
4. The build runs `prisma generate && next build`. Run `prisma migrate deploy` and `prisma db seed` against your production database (e.g. as a one-off or in a deploy step).

> **Note on uploads:** images are written to `public/uploads`. On serverless platforms (Vercel) the filesystem is ephemeral — for production, swap `/api/upload` for an object store (S3, Cloudinary, Vercel Blob) or paste image URLs directly in the editor.

## License
MIT
