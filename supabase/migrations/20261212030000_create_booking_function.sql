-- จองคิว: end_at คำนวณจาก duration_min ในฐานข้อมูล ไม่รับจากหน้าเว็บ
create function public.create_booking(
  p_staff_id bigint,
  p_service_id bigint,
  p_start_at timestamptz,
  p_customer_name text
)
returns public.booking
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_duration int;
  v_end timestamptz;
  v_open time;
  v_close time;
  v_local_start timestamp;
  v_local_end timestamp;
  v_row public.booking;
begin
  if v_uid is null then
    raise exception 'ต้องล็อกอินก่อน' using errcode = '28000';
  end if;

  if p_customer_name is null or btrim(p_customer_name) = '' then
    raise exception 'ต้องใส่ชื่อลูกค้า' using errcode = '22023';
  end if;

  if p_start_at <= now() then
    raise exception 'เลือกเวลาในอนาคตเท่านั้น' using errcode = '22023';
  end if;

  select duration_min into v_duration
  from public.services where id = p_service_id;
  if v_duration is null then
    raise exception 'ไม่พบบริการนี้' using errcode = '22023';
  end if;

  if not exists (select 1 from public.staff where id = p_staff_id) then
    raise exception 'ไม่พบช่างคนนี้' using errcode = '22023';
  end if;

  v_end := p_start_at + make_interval(mins => v_duration);

  -- ต้องอยู่ในเวลาเปิดร้าน (เวลาไทย) และไม่ข้ามวัน
  select open_time, close_time into v_open, v_close from public.shop_hours;
  v_local_start := p_start_at at time zone 'Asia/Bangkok';
  v_local_end := v_end at time zone 'Asia/Bangkok';
  if v_local_start::date <> v_local_end::date
     or v_local_start::time < v_open
     or v_local_end::time > v_close then
    raise exception 'นอกเวลาเปิดร้าน' using errcode = '22023';
  end if;

  begin
    insert into public.booking
      (staff_id, service_id, customer_name, start_at, end_at, user_id, status)
    values
      (p_staff_id, p_service_id, btrim(p_customer_name), p_start_at, v_end, v_uid, 'booked')
    returning * into v_row;
  exception when exclusion_violation then
    raise exception 'ช่างไม่ว่างในเวลานี้' using errcode = '23P01';
  end;

  return v_row;
end;
$$;

revoke execute on function public.create_booking(bigint, bigint, timestamptz, text) from public, anon;
grant execute on function public.create_booking(bigint, bigint, timestamptz, text) to authenticated;
