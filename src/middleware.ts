import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_NAME, verifySession } from "@/lib/jwt";

const EGASI_YOLLARI = [
  "/boshqaruv",
  "/hisobot",
  "/ombor",
  "/menyu",
  "/xodimlar",
  "/bandlovlar",
  "/sozlamalar",
];
const XODIM_YOLLARI = ["/buyurtmalar", "/stollar", "/navbat-boshqaruv"];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const himoyalangan = [...EGASI_YOLLARI, ...XODIM_YOLLARI].some(
    (p) => pathname === p || pathname.startsWith(p + "/"),
  );

  const session = await verifySession(req.cookies.get(COOKIE_NAME)?.value);

  if (pathname === "/kirish" && session) {
    return NextResponse.redirect(
      new URL(session.rol === "owner" ? "/boshqaruv" : "/stollar", req.url),
    );
  }

  if (!himoyalangan) return NextResponse.next();

  if (!session) {
    const url = new URL("/kirish", req.url);
    url.searchParams.set("keyin", pathname);
    return NextResponse.redirect(url);
  }

  // Xodim egasining bo'limlariga kira olmaydi
  const egasiBolimi = EGASI_YOLLARI.some(
    (p) => pathname === p || pathname.startsWith(p + "/"),
  );
  if (egasiBolimi && session.rol !== "owner") {
    return NextResponse.redirect(new URL("/stollar", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/kirish",
    "/boshqaruv/:path*",
    "/hisobot/:path*",
    "/ombor/:path*",
    "/menyu/:path*",
    "/xodimlar/:path*",
    "/bandlovlar/:path*",
    "/sozlamalar/:path*",
    "/buyurtmalar/:path*",
    "/stollar/:path*",
    "/navbat-boshqaruv/:path*",
  ],
};
