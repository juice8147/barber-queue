import { z } from "zod";

// ตัวเลือกใน URL: ช่าง บริการ วันที่
export const slotQuerySchema = z.object({
  staff: z.coerce.number().int().positive(),
  service: z.coerce.number().int().positive(),
  date: z.iso.date(),
});

// ฟอร์มยืนยันการจอง (ไม่มี end_at เพราะฐานข้อมูลคำนวณเอง)
export const bookingSchema = z.object({
  staffId: z.coerce.number().int().positive(),
  serviceId: z.coerce.number().int().positive(),
  startAt: z.iso.datetime({ offset: true, error: "กรุณาเลือกเวลา" }),
  customerName: z
    .string()
    .trim()
    .min(1, "กรุณาใส่ชื่อ")
    .max(100, "ชื่อยาวเกินไป"),
});

export const bookingIdSchema = z.coerce.number().int().positive();
