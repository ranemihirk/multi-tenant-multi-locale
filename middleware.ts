import { withAuth } from 'next-auth/middleware';
import createIntlMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from "next/server";

// import { getPassedToken } from './app/services/authenticationService';
// import { getBaseDomain } from './app/utils/sanitizeDomain';
import { locales, defaultLocale } from "./i18n";

const intlMiddleware = createIntlMiddleware({
  locales,
  defaultLocale
});

export default async function middleware(req: NextRequest) {
  const host = req.headers.get("host") || "";
  const baseDomain =
    process.env.NODE_ENV === "development"
      ? "localhost:3000"
      : process.env.ROOT_DOMAIN!;

  // Root domain → allow
  if (host === baseDomain) return intlMiddleware(req);

  // Extract subdomain → tenant slug
  const tenantSlug = host.replace(`.${baseDomain}`, "");

  const res = intlMiddleware(req);

  // Store the tenant in a custom header or search param
  res.headers.set("x-tenant", tenantSlug);
  return res;
}

export const config = {
  matcher: ["/((?!_next|api-doc|.*\\..*).*)"],
};
