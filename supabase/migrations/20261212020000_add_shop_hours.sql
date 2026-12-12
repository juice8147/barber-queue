-- เวลาเปิดปิดร้าน แบบง่าย: แถวเดียว ใช้ทุกวัน (เวลาไทย)
create table public.shop_hours (
  id int primary key default 1 check (id = 1),
  open_time time not null,
  close_time time not null,
  check (close_time > open_time)
);

insert into public.shop_hours (open_time, close_time) values ('09:00', '18:00');

alter table public.shop_hours enable row level security;

grant select on public.shop_hours to authenticated;

create policy "logged in can read shop_hours"
  on public.shop_hours for select
  to authenticated
  using (true);

-- Supabase ใส่สิทธิ์เริ่มต้นกับตารางใหม่ ต้องเอาออกเหมือนตารางอื่น
revoke truncate, trigger, references on public.shop_hours from anon, authenticated;
