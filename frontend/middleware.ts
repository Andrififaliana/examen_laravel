import { NextRequest, NextResponse } from "next/server";

const AUTH_PAGES = ["/connexion", "/inscription", "/mot-de-passe-oublie"];
const PUBLIC_PAGES = ["/", "/recherche"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("token")?.value;
  const role = request.cookies.get("role")?.value;

  // Pages publiques toujours accessibles
  if (PUBLIC_PAGES.includes(pathname)) {
    return NextResponse.next();
  }

  // Pages d'auth : rediriger vers tableau-de-bord si déjà connecté
  if (AUTH_PAGES.includes(pathname) && token) {
    return NextResponse.redirect(new URL("/tableau-de-bord", request.url));
  }

  // Si pas de token, rediriger vers connexion (les pages protégées uniquement)
  if (!token && !AUTH_PAGES.includes(pathname)) {
    const url = new URL("/connexion", request.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  // Routes admin : réservées aux administrateurs
  if (pathname.startsWith("/admin") && role !== "admin") {
    return NextResponse.redirect(new URL("/tableau-de-bord", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/tableau-de-bord/:path*",
    "/competences/:path*",
    "/besoins/:path*",
    "/echanges/:path*",
    "/messages/:path*",
    "/notifications/:path*",
    "/favoris/:path*",
    "/profil",
    "/admin/:path*",
    "/explorer/:path*",
    "/connexion",
    "/inscription",
    "/mot-de-passe-oublie",
  ],
};
