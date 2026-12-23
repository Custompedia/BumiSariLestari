import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, locales } from "@/shared/i18n/config";

/** Every visitor starts in English; paths without a locale get one. Unknown slugs get their 404 from the pages themselves. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) return;
  request.nextUrl.pathname = `/${defaultLocale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  // Skip Next internals, API routes and any file with an extension.
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
