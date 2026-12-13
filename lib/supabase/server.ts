import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";

// client ฝั่งเซิร์ฟเวอร์ (Server Component / Server Action)
export async function createClient() {
  const cookieStore = await cookies();
  // Supabase อ่านเวลาปัจจุบันตอนเช็ก token จึงต้องรอให้ถึงตอนมีคำขอจริงก่อน
  await io();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Server Component เขียน cookie ไม่ได้ ข้ามได้
          }
        },
      },
    },
  );
}
