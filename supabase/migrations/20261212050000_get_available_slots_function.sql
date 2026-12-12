-- หาเวลาว่างของช่างในวันหนึ่ง (ช่องละ 30 นาที เวลาไทย)
-- คืนแค่เวลาเริ่ม ไม่คืนข้อมูลลูกค้าคนอื่น
create function public.get_available_slots(
  p_staff_id bigint,
  p_service_id bigint,
  p_date date
)
returns table (slot_start timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_duration int;
  v_open time;
  v_close time;
begin
  if auth.uid() is null then
    raise exception 'ต้องล็อกอินก่อน' using errcode = '28000';
  end if;

  select duration_min into v_duration
  from public.services where id = p_service_id;
  if v_duration is null then
    raise exception 'ไม่พบบริการนี้' using errcode = '22023';
  end if;

  select open_time, close_time into v_open, v_close from public.shop_hours;

  return query
  select s.t
  from (
    select ((p_date + v_open) + n * interval '30 minutes')
             at time zone 'Asia/Bangkok' as t
    from generate_series(
      0,
      (extract(epoch from (v_close - v_open)) / 1800)::int - 1
    ) as n
  ) s
  where s.t > now()
    and (s.t at time zone 'Asia/Bangkok')::time + make_interval(mins => v_duration) <= v_close
    and not exists (
      select 1 from public.booking b
      where b.staff_id = p_staff_id
        and b.status = 'booked'
        and tstzrange(b.start_at, b.end_at)
            && tstzrange(s.t, s.t + make_interval(mins => v_duration))
    )
  order by s.t;
end;
$$;

revoke execute on function public.get_available_slots(bigint, bigint, date) from public, anon;
grant execute on function public.get_available_slots(bigint, bigint, date) to authenticated;
