# LoolyTv marketing site

Next.js App Router site for [https://www.loolytv.com](https://www.loolytv.com). `https://loolytv.com` redirects here.

**Hosting:** Vercel (`https://site-looly-tv.vercel.app`). Not part of the VPS Docker stack.

## Scripts

- `npm run dev` — local server (default http://localhost:3000)
- `npm run build` / `npm start` — production

## Environment

Copy `.env.example` to `.env.local` (and set the same vars in the Vercel project):

- `NEXT_PUBLIC_SITE_URL` — canonical site origin (`https://www.loolytv.com`). The apex host is rewritten to `www` so metadata never points at the redirect.
- `NEXT_PUBLIC_API_URL` — Nest API origin (waitlist, contact, data-deletion), e.g. `https://api.loolytv.com`
- `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` — Google reCAPTCHA **v3** site key (browser)
- `RECAPTCHA_SECRET_KEY` — Google reCAPTCHA **v3** secret (server only; never expose to the client)

Forms (`waitlist`, `contact`, `data-deletion`) obtain a v3 token in the browser, then POST to Next.js `/api/public/*` routes which verify the token with Google before proxying to the Nest API.

## Locales

`en` (default) at `/`; `fr`, `ar` (RTL), `es` under `/[locale]`. `/en` redirects to `/`.

Legal pages (English) live at `/legal/*`.
