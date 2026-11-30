# Dashboard Tren Kain

Dashboard tren kain supplierkain.com — memantau kain yang lagi ramai dibahas di Instagram, Threads, dan Facebook dari pencarian publik. Diperbarui harian oleh report cron Muse.

- **Framework:** Next.js (App Router), server-rendered, data dibaca langsung dari MySQL/MariaDB setiap request.
- **Database:** MySQL `supplie3_kain_trends` (skema di `db/schema.sql`).
- **Deploy:** Vercel, terhubung ke repo ini — setiap push ke `main` otomatis deploy.
- **Ingest harian:** `POST /api/ingest` dengan header `x-ingest-secret` (env `INGEST_SECRET`).

## Environment Variables (Vercel / .env.local)

Lihat `.env.example`. Nilai asli hanya di-set di Vercel, tidak pernah di-commit.

## Jalan lokal

```bash
npm install
npm run dev
```
