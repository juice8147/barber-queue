-- ห้ามชื่อบริการ/ชื่อช่างซ้ำ (ไม่สนตัวพิมพ์เล็กใหญ่และช่องว่างหัวท้าย)
create unique index services_name_unique on public.services (lower(btrim(name)));
create unique index staff_name_unique on public.staff (lower(btrim(name)));
