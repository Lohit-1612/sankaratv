# Database Folder

This directory stores the SQLite schema and runtime database file separately from `backend/`, `Frontend/`, `admin/`, and `public/`.

- `schema.sql` — Declarative SQLite tables and indexes (`volumes`, `site_settings`, `admin_users`, `orders`, `order_items`, `idempotency_keys`, `inquiries`).
- `data/sankaratv.sqlite` — Runtime SQLite database file (path configured via `DATABASE_PATH` and `SCHEMA_PATH` in `backend/.env`).
