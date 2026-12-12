-- 1) เอาสิทธิ์อันตรายออก (RLS ไม่กัน TRUNCATE)
revoke truncate, trigger, references
  on public.booking, public.services, public.staff
  from anon, authenticated;

-- 2) ให้คนล็อกอินอ่านรายการบริการและช่างได้ (ข้อมูลหน้าร้าน ไม่ใช่ข้อมูลลูกค้า)
grant select on public.services, public.staff to authenticated;

create policy "logged in can read services"
  on public.services for select
  to authenticated
  using (true);

create policy "logged in can read staff"
  on public.staff for select
  to authenticated
  using (true);

-- 3) policy admin เป็น ALL อยู่แล้ว เปลี่ยนชื่อให้ตรงสิทธิ์
alter policy "admin read all bookings"
  on public.booking
  rename to "admin full access bookings";
