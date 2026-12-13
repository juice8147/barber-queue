"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { idSchema, serviceSchema, staffSchema } from "@/lib/validations/admin";
import type { AdminState } from "@/components/dashboard/admin-form";

export async function saveService(
  _prev: AdminState,
  formData: FormData,
): Promise<AdminState> {
  return save("services", serviceSchema, formData);
}

export async function saveStaff(
  _prev: AdminState,
  formData: FormData,
): Promise<AdminState> {
  return save("staff", staffSchema, formData);
}

// เพิ่ม (ไม่มี id) แก้ (มี id) หรือลบ (กดปุ่มลบ) — สิทธิ์ admin ตรวจโดย RLS
async function save(
  table: "services" | "staff",
  schema: typeof serviceSchema | typeof staffSchema,
  formData: FormData,
): Promise<AdminState> {
  const supabase = await createClient();
  const rawId = formData.get("id");
  const id = rawId === null ? null : idSchema.safeParse(rawId);
  if (id && !id.success) return { error: "ไม่พบรายการนี้" };

  let result;
  if (formData.get("intent") === "delete") {
    if (!id) return { error: "ไม่พบรายการนี้" };
    result = await supabase.from(table).delete().eq("id", id.data).select("id");
  } else {
    const parsed = schema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) return { error: parsed.error.issues[0].message };
    result = id
      ? await supabase
          .from(table)
          .update(parsed.data)
          .eq("id", id.data)
          .select("id")
      : await supabase.from(table).insert(parsed.data).select("id");
  }

  // 23505 = ชื่อซ้ำกับที่มีอยู่
  if (result.error?.code === "23505") {
    return { error: "มีชื่อนี้อยู่แล้ว ให้แก้ที่รายการเดิม" };
  }
  // 23503 = มีคิวอ้างถึงแถวนี้อยู่
  if (result.error?.code === "23503") {
    return { error: "ลบไม่ได้ เพราะมีคิวที่ใช้รายการนี้อยู่" };
  }
  // ถ้าไม่มีสิทธิ์ RLS จะไม่แก้อะไรและไม่แจ้ง error จึงต้องเช็กจำนวนแถว
  if (result.error || result.data.length === 0) {
    return { error: "บันทึกไม่สำเร็จ" };
  }

  refresh();
  return { success: "บันทึกแล้ว" };
}
