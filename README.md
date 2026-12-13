# FinTrack

Personal finance tracker — React 19 + Vite + Express + PostgreSQL + Firebase Auth.

---

## Local development

```bash
cp .env.example .env
# Fill in .env (see variable reference below)
npm install
npm run dev        # starts Express + Vite dev-middleware on http://localhost:3000
```

---

## Vercel deployment

### 1. Build & output

The project uses `vercel.json` to:
- Build the frontend with `vite build` → output to `dist/`
- Route all `/api/*` requests to `api/index.ts` (Express serverless function)
- Serve `dist/` as static files for everything else

### 2. Required environment variables on Vercel

Set these in **Vercel Dashboard → Project → Settings → Environment Variables**:

| Variable | Required | Description |
|---|---|---|
| `SQL_HOST` | ✅ | PostgreSQL host |
| `SQL_USER` | ✅ | PostgreSQL user |
| `SQL_PASSWORD` | ✅ | PostgreSQL password |
| `SQL_DB_NAME` | ✅ | PostgreSQL database name |
| `SESSION_SECRET` | ✅ | Random 32-byte hex string — keeps sessions alive across cold starts |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | ✅ | Full Firebase service account JSON (for Google auth) |
| `APP_URL` | ✅ | Your Vercel URL, e.g. `https://yourapp.vercel.app` |
| `RESEND_API_KEY` | optional | Outbound email for verification/reset links |
| `EMAIL_FROM` | optional | Sender address for Resend |
| `GEMINI_API_KEY` | optional | Gemini AI features |

#### Generating SESSION_SECRET
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

#### Getting FIREBASE_SERVICE_ACCOUNT_JSON
1. Firebase Console → Project Settings → Service Accounts
2. Click **Generate new private key** → download JSON
3. Paste the **entire JSON** as the value (Vercel handles multi-line secrets)

### 3. Firebase Authorized Domains

In **Firebase Console → Authentication → Settings → Authorized Domains**, add:
- Your Vercel production domain (e.g. `yourapp.vercel.app`)
- Any custom domain you've configured

Without this step, the Google sign-in popup throws `auth/unauthorized-domain`.

### 4. Database migrations

Run migrations against your production database before first deploy:
```bash
SQL_HOST=... SQL_ADMIN_USER=... SQL_ADMIN_PASSWORD=... SQL_DB_NAME=... npm run db:migrate
```

---

## Authentication architecture

| Method | Flow |
|---|---|
| Email/password | Register/login → server issues `slfp.v1.*` HMAC token → stored in `sessionStorage` + HttpOnly cookie |
| Google OAuth | Firebase popup → ID token sent to `/api/auth/google` → server verifies via Admin SDK → issues same HMAC token |
| Session restore | On page reload, `sessionStorage` token is restored into memory before the first API call |
| Logout | Clears in-memory token, `sessionStorage`, HttpOnly cookie, and signs out of Firebase |
