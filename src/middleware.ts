import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Match `/` and unprefixed routes so English can live at `/` (as-needed).
  // Keep /pair, /legal and /reset-password out of locale routing.
  // Password reset emails link to /reset-password; locale middleware would 404 it.
  matcher: [
    "/",
    "/(en|fr|ar|es)/:path*",
    "/((?!api|legal|pair|reset-password|_next|_vercel|.*\\..*).*)",
  ],
};
