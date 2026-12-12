import { z } from "zod";

// ตรวจข้อมูลจากฟอร์ม login / register
export const authSchema = z.object({
  email: z.email("อีเมลไม่ถูกต้อง"),
  password: z.string().min(8, "รหัสผ่านต้องยาวอย่างน้อย 8 ตัว"),
});
