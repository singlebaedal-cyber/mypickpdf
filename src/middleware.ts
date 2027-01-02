import { NextRequest, NextResponse } from "next/server";

const SUBDOMAIN_IDS = new Set([
  // Phase 1 (Core 10)
  "money", "grant", "house", "health", "job", "car", "ai", "law", "saving", "biz",
  // Phase 2 (Next 10 High-CPC)
  "pension", "insure", "cheongyak", "credit", "etf", "tax", "welfare", "baby", "senior", "med",
  // Phase 3 (Next 10 Life & Career)
  "edu", "travel", "pet", "phone", "shop", "diet", "work", "realty", "startup", "patent",
  // Phase 4 (Next 10 Seasonal & Everyday)
  "holiday", "weather", "clean", "drive", "silver", "youth", "family", "stock", "card", "tip",
]);

export function middleware(req: NextRequest) {
  const host = (req.headers.get("host") || "").toLowerCase().split(":")[0];
  const { pathname } = req.nextUrl;

  if (!host.endsWith(".pdfpick.kr")) {
    return NextResponse.next();
  }

  const sub = host.slice(0, -".pdfpick.kr".length);
  if (!SUBDOMAIN_IDS.has(sub)) {
    return NextResponse.next();
  }

  // Keep Next.js internals, API routes, ads.txt, icons, and IndexNow verification files at root
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api/") ||
    pathname === "/ads.txt" ||
    pathname === "/favicon.ico" ||
    pathname === "/icon.png" ||
    pathname === "/apple-icon.png" ||
    (pathname.startsWith("/pdfpick") && pathname.endsWith(".txt"))
  ) {
    return NextResponse.next();
  }

  if (pathname.startsWith(`/sites/${sub}`)) {
    return NextResponse.next();
  }

  const url = req.nextUrl.clone();
  url.pathname = pathname === "/" ? `/sites/${sub}` : `/sites/${sub}${pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|mascot/).*)"],
};
