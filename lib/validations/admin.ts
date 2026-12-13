import { z } from "zod";

// ตรวจข้อมูลจากฟอร์มจัดการบริการและช่าง
const name = z
  .string()
  .trim()
  .min(1, "กรุณาใส่ชื่อ")
  .max(100, "ชื่อยาวเกินไป");

export const idSchema = z.coerce.number().int().positive();

export const staffSchema = z.object({ name });

export const serviceSchema = z.object({
  name,
  price: z.coerce
    .number({ error: "ราคาต้องเป็นตัวเลข" })
    .int("ราคาต้องเป็นจำนวนเต็ม")
    .min(0, "ราคาห้ามติดลบ"),
  duration_min: z.coerce
    .number({ error: "ระยะเวลาต้องเป็นตัวเลข" })
    .int("ระยะเวลาต้องเป็นจำนวนเต็ม")
    .min(1, "ระยะเวลาต้องมากกว่า 0")
    .max(480, "ระยะเวลาต้องไม่เกิน 480 นาที"),
});
