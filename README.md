# Luckprops (`Luckprops-website-`)

> **Apne ghar jesa kuch nahi.**
> Full-stack web application for discovering verified PGs, flats, rooms, and rental properties across India, built with React 19, Vite 6, Tailwind CSS v4, Express, and Gemini Maps grounding.

## Directory Structure

```text
.
├── backend/
│   ├── app.js                       # Hostinger Node.js startup shim (imports ./server.js)
│   ├── devAuth.ts                   # Developer portal authentication & sessions
│   ├── security.ts                  # Security headers, rate limits & path guards
│   └── server.ts                    # Express API & static frontend server
├── frontend/
│   ├── public/
│   │   ├── assets/
│   │   │   └── luckprops_logo.jpg   # Public logo for favicon, OG/Twitter & JSON-LD
│   │   ├── robots.txt
│   │   └── sitemap.xml
│   ├── src/
│   │   ├── assets/images/
│   │   │   └── luckprops_logo.jpg   # Vite-bundled official logo asset
│   │   ├── components/
│   │   │   ├── layout/              # Navbar, Footer
│   │   │   ├── modals/              # Auth, ContactOwner, PropertyComparison, ScheduleVisit
│   │   │   ├── property/            # CompareFloatingBar, PropertyCard, PropertyGallery, PropertyGrid
│   │   │   ├── search/              # FilterPanel, SearchBar
│   │   │   └── ui/                  # LuckpropsLogo
│   │   ├── context/                 # Auth, Compare, Theme, Toast providers
│   │   ├── data/                    # Amenities, locations, properties & local DB helpers
│   │   ├── utils/                   # API client, transport cipher & favorite helpers
│   │   ├── views/                   # Page-level views (Home, Properties, Detail, Portals, etc.)
│   │   ├── App.tsx                  # Root app shell & view router
│   │   ├── index.css                # Tailwind v4 styles & dark mode tokens
│   │   ├── main.tsx                 # React entry point
│   │   └── types.ts                 # Shared TypeScript interfaces
│   └── index.html                   # SPA shell & SEO metadata
├── .env.example                     # Environment variable template
├── metadata.json                    # App metadata
├── package.json                     # Dependencies & npm scripts
├── tsconfig.json                    # TypeScript configuration
└── vite.config.ts                   # Vite 6 configuration (root: frontend/, outDir: dist/)
```

## Setup

```bash
npm install
cp .env.example .env
```

### Environment Variables

See [`.env.example`](.env.example):

| Variable | Description |
| :--- | :--- |
| `PORT` | Server port (defaults to `3000`) |
| `GEMINI_API_KEY` | Google Gemini API key for server-side Maps grounding & place insights |
| `DEV_AKSHAT_PASSWORD` | Developer portal password |
| `DEV_VIKAS_PASSWORD` | Developer portal password |
| `DEV_SESSION_SECRET` | Secret used to sign developer portal sessions |
| `ALLOWED_ORIGINS` | Comma-separated allowed CORS origins |
| `ADMIN_PRIMARY_EMAIL` | Primary admin routing email (server-side only) |
| `ADMIN_SECONDARY_EMAIL` | Secondary admin routing email (server-side only) |
| `ADMIN_DESK_PHONE` | Admin desk phone number (server-side only) |

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start dev server (`tsx backend/server.ts`) |
| `npm run build:client` | Build frontend bundle into `dist/` (`vite build`) |
| `npm run build:server` | Bundle Express backend into `backend/server.js` (`esbuild`) |
| `npm run build` | Build both client and server |
| `npm start` | Start production server (`node backend/server.js`) |
| `npm run preview` | Preview built frontend (`vite preview`) |
| `npm run lint` | Typecheck the workspace (`tsc --noEmit`) |
| `npm run clean` | Remove build artifacts (`dist/` and `backend/server.js`) |
