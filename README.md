# ระบบจองคิวร้านตัดผม

เว็บจองคิวร้านตัดผม ลูกค้าจองและยกเลิกคิวเอง ส่วน admin ดูคิวและจัดการร้าน

## ความสามารถ

**ลูกค้า**
- สมัครสมาชิกและเข้าสู่ระบบ
- เลือกช่าง บริการ และวันที่ แล้วจองเวลาที่ว่าง
- ดูคิวของตัวเองและยกเลิก

**Admin**
- สรุปคิววันนี้และรายได้คาดการณ์
- ดูคิวทั้งหมดและยกเลิก
- เพิ่ม แก้ ลบ บริการและช่าง

## เทคโนโลยี

Next.js (App Router), TypeScript, Tailwind CSS, Supabase (Postgres + Auth)

## การออกแบบที่สำคัญ

- **กันจองซ้อนที่ฐานข้อมูล:** exclusion constraint `no_overlap` กันช่างคนเดียวถูกจองเวลาทับกัน แม้กดจองพร้อมกัน
- **จองและยกเลิกผ่าน database function:** เวลาสิ้นสุดคำนวณในฐานข้อมูล ไม่รับค่าจากหน้าเว็บ
- **สิทธิ์อยู่ที่ RLS:** ลูกค้าอ่านได้เฉพาะคิวตัวเอง สิทธิ์ admin อ่านจาก `app_metadata`
- **หาเวลาว่างไม่เปิดเผยข้อมูลลูกค้า:** คืนแค่เวลาเริ่มที่ว่าง

## รันในเครื่อง

1. `npm install`
2. คัดลอก `.env.example` เป็น `.env.local` แล้วใส่ URL และ publishable key ของโปรเจกต์ Supabase
3. `npm run dev` แล้วเปิด http://localhost:3000

## ตั้งฐานข้อมูลใหม่

1. รันไฟล์ใน `supabase/migrations/` เรียงตามชื่อ ใน SQL Editor ของ Supabase
2. ใน Authentication เปิด Email provider และปิด Confirm email
3. สมัครบัญชีผ่านหน้าเว็บ แล้วตั้งเป็น admin (เปลี่ยนอีเมลก่อนรัน):

   ```sql
   update auth.users
   set raw_app_meta_data = raw_app_meta_data || '{"role":"admin"}'::jsonb
   where email = 'admin@your-domain.com';
   ```

4. ออกจากระบบแล้วเข้าใหม่ จากนั้นเพิ่มช่างและบริการจากหน้า admin
