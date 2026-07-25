import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

// ⚠️ Ne pas importer depuis lib/auth/session ici : ce module tire next/headers &
// node:crypto, interdits dans le middleware (edge). On duplique juste la constante.
const SESSION_COOKIE = "nm_session";

// Protection légère au bord (edge). Le contrôle fin (chargement praticien) se
// fait dans les pages/actions serveur.
const FULL_ONLY = ["/dashboard", "/clients", "/library", "/settings"];
const NEEDS_SESSION = [...FULL_ONLY, "/two-factor"];

async function readStep(req: NextRequest): Promise<"2fa" | "full" | null> {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const secret = process.env.AUTH_SECRET;
  if (!secret) return null;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret));
    return payload.step === "full" ? "full" : payload.step === "2fa" ? "2fa" : null;
  } catch {
    return null;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const needsSession = NEEDS_SESSION.some((p) => pathname === p || pathname.startsWith(p + "/"));
  if (!needsSession) return NextResponse.next();

  const step = await readStep(req);
  if (!step) return NextResponse.redirect(new URL("/login", req.url));

  const isFullOnly = FULL_ONLY.some((p) => pathname === p || pathname.startsWith(p + "/"));
  if (isFullOnly && step !== "full") {
    // Session en attente de 2FA → renvoyer vers la vérification.
    return NextResponse.redirect(new URL("/two-factor", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/clients/:path*", "/library/:path*", "/settings/:path*", "/two-factor/:path*"],
};
