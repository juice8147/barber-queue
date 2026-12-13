"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { bookingIdSchema, bookingSchema } from "@/lib/validations/booking";

export type BookingState = { error?: string; success?: string };

export async function createBooking(
  _prev: BookingState,
  formData: FormData,
): Promise<BookingState> {
  const parsed = bookingSchema.safeParse({
    staffId: formData.get("staffId"),
    serviceId: formData.get("serviceId"),
    startAt: formData.get("startAt") ?? "",
    customerName: formData.get("customerName"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  // ฐานข้อมูลตรวจผู้ใช้ เวลาเปิดร้าน และคิวซ้อนเองใน create_booking
  const supabase = await createClient();
  const { error } = await supabase.rpc("create_booking", {
    p_staff_id: parsed.data.staffId,
    p_service_id: parsed.data.serviceId,
    p_start_at: parsed.data.startAt,
    p_customer_name: parsed.data.customerName,
  });

  // โหลดเวลาว่างใหม่ ทั้งตอนจองได้และตอนโดนคนอื่นจองตัดหน้า
  refresh();

  if (error) return { error: "จองไม่สำเร็จ: " + error.message };
  return { success: "จองคิวสำเร็จ" };
}

export type CancelState = { error?: string };

export async function cancelBooking(
  _prev: CancelState,
  formData: FormData,
): Promise<CancelState> {
  const parsed = bookingIdSchema.safeParse(formData.get("bookingId"));
  if (!parsed.success) return { error: "ไม่พบคิวนี้" };

  // cancel_booking ตรวจเองว่าเป็นเจ้าของคิว และคิวยังไม่เริ่ม
  const supabase = await createClient();
  const { error } = await supabase.rpc("cancel_booking", {
    p_booking_id: parsed.data,
  });

  refresh();

  if (error) return { error: "ยกเลิกไม่สำเร็จ: " + error.message };
  return {};
}
