# ระบบจองคิวร้านตัดผม

ลูกค้าจองและยกเลิกคิว ส่วน admin ดูคิวทั้งหมด ทำเพื่อยื่นฝึกงาน fullstack ผู้ทำเป็นมือใหม่

## Stack
Next.js (App Router), TypeScript, Tailwind, Supabase (Postgres + Auth), deploy บน Vercel
เช็กเวอร์ชันจาก `package.json` ก่อนเขียนโค้ดที่ขึ้นกับเวอร์ชัน

## วิธีสอน
- ตอบภาษาไทย สั้นและง่าย ทีละอย่าง แล้วรอคำตอบ
- บอกว่าโค้ดทำอะไร ทำไมต้องทำ วิธีทดสอบ และผลที่ควรเห็น
- ดูโค้ดและโครงสร้างจริงก่อนเขียน ห้ามเดา
- เตือนก่อนใช้คำสั่งที่ลบหรือแก้ข้อมูล
- ไม่แน่ใจเรื่องที่เปลี่ยนตามเวอร์ชัน ให้บอกตรงๆ

## คำสั่ง
- `npm run dev` รันในเครื่อง
- `npm run lint` ตรวจโค้ด
- `npm run build` ตรวจก่อน deploy
- ยังไม่มีคำสั่ง test

## โครงสร้าง
```
app/
  (customer)/booking/       หน้าจอง
  (customer)/my-bookings/   คิวของฉัน
  admin/dashboard/
  admin/bookings/
  admin/staff/
  admin/services/
  login/
  register/
components/                 ui/, booking/, dashboard/
features/booking/           logic การจองและยกเลิก
lib/supabase/               สร้าง Supabase client
lib/validations/            ตรวจข้อมูลจากฟอร์ม
types/
utils/
supabase/migrations/          SQL ทุกคำสั่งที่แก้ฐานข้อมูล
.env.example                  ชื่อตัวแปรเท่านั้น ไม่ใส่ค่าจริง
```

- สร้างโฟลเดอร์เมื่อมีไฟล์จะใส่ ไม่สร้างเปล่าไว้ก่อน
- ยังไม่มี `app/api/` เรียก database function ผ่าน Supabase ตรงๆ เพิ่มเมื่อจำเป็น
- ชื่อในโค้ดใช้ `staff` และ `booking` ให้ตรงกับฐานข้อมูล
- `services` หมายถึงบริการของร้านเท่านั้น
- ไม่เพิ่มชั้นหรือ abstraction ถ้ายังไม่จำเป็น

## ฐานข้อมูล
- `services` (id, name, price, duration_min)
- `staff` (id, name)
- `booking` (id, staff_id, service_id, customer_name, start_at, end_at, user_id, status) ชื่อไม่มี s
- `status` เป็น `booked` / `cancelled`
- `shop_hours` (open_time, close_time) แถวเดียว ใช้ทุกวัน เวลาไทย
- `no_overlap` กันช่างคนเดียวถูกจองเวลาทับกัน
- RLS: ลูกค้าอ่านคิวตัวเอง, admin อ่านทุกคิว และจัดการ `services` กับ `staff` ได้
- GRANT: `authenticated` อ่าน `booking` ได้

## กฎที่ห้ามพลาด
- `end_at` คำนวณในฐานข้อมูลจาก `duration_min` ห้ามรับจากหน้าเว็บ
- จองและยกเลิกผ่าน database function
- `create_booking` จำกัด: ล่วงหน้าไม่เกิน 30 วัน, ช่องละ 30 นาที, ชื่อไม่เกิน 100 ตัว, ลูกค้ามีคิวรอได้ 3 คิว
- function แบบ `security definer` ต้องตั้ง `search_path`, ตรวจผู้ใช้ข้างใน และจำกัดสิทธิ์ `execute`
- หาเวลาว่างต้องไม่ส่งข้อมูลลูกค้าคนอื่นกลับมา
- สิทธิ์ admin อ่านจาก `app_metadata` ห้ามใช้ `user_metadata`
- ตารางใหม่ต้องเปิด RLS
- ห้ามใส่ `service_role` key ในโค้ดฝั่งหน้าเว็บ และห้าม commit `.env.local`

## ค้างอยู่ (ลบหัวข้อย่อยเมื่อทำเสร็จ)
- `user_id` ยังเป็น null ได้ เพราะมีคิวเดิมที่ไม่มีเจ้าของ ต้องดูแถวก่อน ห้ามลบเอง
