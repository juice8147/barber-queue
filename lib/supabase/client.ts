import { createBrowserClient } from "@supabase/ssr";

// client ฝั่งเบราว์เซอร์ (ใช้ใน Client Component)
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
