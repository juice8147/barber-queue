import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// ทำงานก่อนทุกหน้า: ต่ออายุ session และส่งคนไม่ล็อกอินไป /login
// หมายเหตุ: นี่แค่ช่วยให้ใช้งานสะดวก ความปลอดภัยจริงอยู่ที่ RLS และ database function
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // getClaims ตรวจลายเซ็น token แล้วต่ออายุ session ให้
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  const path = request.nextUrl.pathname;

  const needLogin =
    path.startsWith("/booking") ||
    path.startsWith("/my-bookings") ||
    path.startsWith("/admin");

  if (needLogin && !claims) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // role อ่านจาก app_metadata เท่านั้น (user_metadata ผู้ใช้แก้เองได้)
  if (path.startsWith("/admin") && claims?.app_metadata?.role !== "admin") {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  // ข้ามไฟล์ static และรูป
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
