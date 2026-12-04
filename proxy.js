import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";

function dashboardUntukRole(role) {
  if (role === "admin") return "/admin";
  if (role === "supplier") return "/supplier";
  return "/umkm";
}

function redirectDenganCookie(targetPath, request, sourceResponse) {
  const targetUrl = request.nextUrl.clone();
  targetUrl.pathname = targetPath;
  targetUrl.search = "";
  const redirectResponse = NextResponse.redirect(targetUrl);
  if (sourceResponse) {
    sourceResponse.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });
  }
  return redirectResponse;
}

export async function proxy(request) {
  const { pathname } = request.nextUrl;

  if (
    pathname === "/admin/login" ||
    pathname.startsWith("/admin/login/") ||
    pathname === "/supplier/daftar" ||
    pathname.startsWith("/supplier/daftar/")
  ) {
    return NextResponse.next({ request });
  }

  const loginTujuan = pathname.startsWith("/admin") ? "/admin/login" : "/login";
  const url = process.env.SUPABASE_URL;
  const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    return redirectDenganCookie(loginTujuan, request, null);
  }

  let response = NextResponse.next({ request });
  let user = null;
  let profil = null;

  try {
    const supabase = createServerClient(url, publishableKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    });

    const { data, error } = await supabase.auth.getUser();
    if (!error && data?.user) {
      user = data.user;
      const { data: dataProfil } = await supabase
        .from("profil_pengguna")
        .select("role, aktif")
        .eq("user_id", user.id)
        .maybeSingle();
      profil = dataProfil ?? null;
    }
  } catch {
    user = null;
    profil = null;
  }

  if (!user || !profil || profil.aktif === false) {
    return redirectDenganCookie(loginTujuan, request, response);
  }

  if (pathname.startsWith("/admin") && profil.role !== "admin") {
    return redirectDenganCookie(dashboardUntukRole(profil.role), request, response);
  }

  if (pathname.startsWith("/supplier") && profil.role !== "supplier") {
    return redirectDenganCookie(dashboardUntukRole(profil.role), request, response);
  }

  if (pathname.startsWith("/umkm") && profil.role !== "umkm") {
    return redirectDenganCookie(dashboardUntukRole(profil.role), request, response);
  }

  return response;
}

export const config = {
  matcher: [
    "/admin",
    "/admin/:path*",
    "/supplier",
    "/supplier/:path*",
    "/umkm",
    "/umkm/:path*",
    "/akun",
    "/akun/:path*",
  ],
};
