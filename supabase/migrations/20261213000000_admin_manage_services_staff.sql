-- admin เพิ่ม แก้ ลบ บริการและช่างได้ (ลูกค้ายังอ่านได้อย่างเดียว)
grant insert, update, delete on public.services, public.staff to authenticated;

create policy "admin manage services"
  on public.services for all
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "admin manage staff"
  on public.staff for all
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- กันข้อมูลผิด
alter table public.services
  add constraint services_price_check check (price >= 0),
  add constraint services_duration_check check (duration_min > 0);
