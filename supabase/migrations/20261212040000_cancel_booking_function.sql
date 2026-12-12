-- ยกเลิกคิว: เจ้าของคิว หรือ admin (อ่านจาก app_metadata) เท่านั้น
create function public.cancel_booking(p_booking_id bigint)
returns public.booking
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_is_admin boolean;
  v_row public.booking;
begin
  if v_uid is null then
    raise exception 'ต้องล็อกอินก่อน' using errcode = '28000';
  end if;

  v_is_admin := coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);

  select * into v_row from public.booking where id = p_booking_id for update;

  -- ไม่ใช่เจ้าของและไม่ใช่ admin: ตอบเหมือนไม่พบ ไม่บอกว่ามีคิวนี้อยู่
  if not found or (v_row.user_id is distinct from v_uid and not v_is_admin) then
    raise exception 'ไม่พบคิวนี้' using errcode = '22023';
  end if;

  if v_row.status = 'cancelled' then
    raise exception 'คิวนี้ถูกยกเลิกแล้ว' using errcode = '22023';
  end if;

  if v_row.start_at <= now() then
    raise exception 'คิวนี้เริ่มไปแล้ว ยกเลิกไม่ได้' using errcode = '22023';
  end if;

  update public.booking set status = 'cancelled'
  where id = p_booking_id
  returning * into v_row;

  return v_row;
end;
$$;

revoke execute on function public.cancel_booking(bigint) from public, anon;
grant execute on function public.cancel_booking(bigint) to authenticated;
