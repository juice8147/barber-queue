-- เพิ่มสถานะคิว แถวเดิมได้ 'booked'
alter table public.booking
  add column status text not null default 'booked'
  check (status in ('booked', 'cancelled'));

-- สร้าง no_overlap ใหม่ ให้นับเฉพาะคิวที่ยัง booked
alter table public.booking drop constraint no_overlap;

alter table public.booking
  add constraint no_overlap
  exclude using gist (
    staff_id with =,
    tstzrange(start_at, end_at) with &&
  ) where (status = 'booked');
