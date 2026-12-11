# Sri Sankara TV – 1000 Namangal 1000 Kathaigal

Full-stack web application for **Sri Sankara TV – 1000 Namangal 1000 Kathaigal** (by Dr. U. Ve. Venkatesh), structured with **Classic Atomic Design** inside `Frontend` and `admin`, a TypeScript/SQLite `backend`, separated `.env` files, and a single shared root `public/` directory.

## Folder Structure

```text
sankaratgv/
├── public/                 # Single shared public directory (logo, favicon, uploaded covers)
│   ├── favicon.svg
│   ├── images/
│   │   └── sri-sankara-logo.svg
│   └── uploads/
│       └── covers/
├── Frontend/               # Customer storefront (React + Vite + Tailwind + Atomic Design)
│   ├── .env
│   ├── .env.example
│   └── src/
│       ├── components/
│       │   ├── ui/
│       │   ├── cards/
│       │   ├── sections/
│       │   └── layouts/
│       ├── config/env.ts
│       ├── context/
│       ├── pages/
│       ├── services/
│       ├── styles/
│       ├── types/
│       └── utils/
├── admin/                  # Admin console (React + Vite + Tailwind + Atomic Design)
│   ├── .env
│   ├── .env.example
│   └── src/
│       ├── components/
│       │   ├── atoms/
│       │   ├── molecules/
│       │   ├── organisms/
│       │   └── templates/
│       ├── config/env.ts
│       ├── pages/
│       ├── services/
│       ├── styles/
│       └── types/
├── database/               # Separate database folder (SQLite schema + data storage)
│   ├── README.md
│   ├── schema.sql
│   └── data/
└── backend/                # Express + TypeScript + SQLite API
    ├── .env
    ├── .env.example
    └── src/
        ├── config/env.ts
        ├── db/
        ├── middleware/
        ├── routes/
        ├── services/
        ├── types/
        ├── utils/
        └── validators/
```

## Running Locally

Start each service in its own terminal (all ports, origins, credentials, and URLs are read strictly from each folder's `.env`):

```bash
# 1. Backend API
cd backend && npm run dev

# 2. Frontend Storefront
cd Frontend && npm run dev

# 3. Admin Console
cd admin && npm run dev
```
