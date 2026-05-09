import { NextResponse } from "next/server";

export function middleware(request) {
  const pathname = request.nextUrl.pathname;

  // Handle /@username/slug routes — rewrite to /profile/username/slug
  if (pathname.match(/^\/@[a-zA-Z0-9_]+\/.+$/)) {
    const parts = pathname.split("/").filter(Boolean);
    const username = parts[0].slice(1); // remove @
    const slug = parts.slice(1).join("/");
    const url = request.nextUrl.clone();
    url.pathname = `/profile/${username}/${slug}`;
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next|favicon|manifest|og-image|robots|sitemap).*)"],
};
