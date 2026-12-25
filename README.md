# Petite Theory

Cake shop website with an admin panel. Customers build a cart and send the order over WhatsApp.

- `frontend/` - Next.js website and the admin panel at `/admin`
- `backend/` - Express API, MongoDB database, Cloudinary for photos

## Run locally

Copy `.env.example` to `.env` in `backend/` and to `.env.local` in `frontend/`, and fill in the values. Then run in each folder:

```
npm install
npm run dev
```

The website opens on http://localhost:8081 and the API on http://localhost:5000.

## Go live on Vercel

Create two projects from this repository:

| Project | Root directory | Environment variables |
| --- | --- | --- |
| API | `backend` | `MONGO_URI`, `MONGO_USER`, `MONGO_PASSWORD`, `JWT_SECRET`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` |
| Website | `frontend` | `NEXT_PUBLIC_API_URL` (API address ending in `/api`), `NEXT_PUBLIC_SITE_URL` (own domain, if any) |

The admin account is created on the first login from `ADMIN_USERNAME` and `ADMIN_PASSWORD` (at least 8 characters). Never commit passwords or keys.

## Festive theme

Set `FESTIVE` to `true` in `frontend/src/config/theme.ts` for Diwali.
