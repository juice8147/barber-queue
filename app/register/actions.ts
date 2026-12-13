"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { authSchema } from "@/lib/validations/auth";
import type { AuthState } from "@/components/ui/auth-form";

export async function register(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = authSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp(parsed.data);
  if (error) return { error: "สมัครไม่สำเร็จ: " + error.message };

  // ถ้าเปิด Confirm email จะยังไม่มี session ต้องบอกให้ไปยืนยันก่อน
  if (!data.session) {
    return { error: "กรุณากดลิงก์ยืนยันในอีเมล แล้วเข้าสู่ระบบ" };
  }

  // ปิด Confirm email ไว้ สมัครแล้วล็อกอินให้เลย
  redirect("/");
}
