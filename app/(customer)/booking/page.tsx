import { Suspense } from "react";
import { SlotForm } from "@/components/booking/slot-form";
import { createClient } from "@/lib/supabase/server";
import { slotQuerySchema } from "@/lib/validations/booking";

export default function BookingPage({ searchParams }: PageProps<"/booking">) {
  return (
    <main className="page max-w-sm">
      <h1 className="title">จองคิว</h1>
      <Suspense fallback={<p className="mt-4">กำลังโหลด...</p>}>
        <Booking searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

// ขั้นที่ 1 เลือกช่าง บริการ วันที่ (เก็บไว้ใน URL) ขั้นที่ 2 เลือกเวลาแล้วจอง
async function Booking({
  searchParams,
}: Pick<PageProps<"/booking">, "searchParams">) {
  const params = await searchParams;
  const query = slotQuerySchema.safeParse(params);
  const supabase = await createClient();

  const [staff, services] = await Promise.all([
    supabase.from("staff").select("id, name").order("id"),
    supabase.from("services").select("id, name, price, duration_min").order("id"),
  ]);
  if (staff.error || services.error) {
    return <p className="error mt-4">โหลดข้อมูลร้านไม่สำเร็จ</p>;
  }

  const slots = query.success
    ? await supabase.rpc("get_available_slots", {
        p_staff_id: query.data.staff,
        p_service_id: query.data.service,
        p_date: query.data.date,
      })
    : null;

  // วันนี้ตามเวลาไทย รูปแบบ YYYY-MM-DD
  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Bangkok",
  });
  // ฐานข้อมูลให้จองล่วงหน้าได้ไม่เกิน 30 วัน
  const lastDay = new Date(
    Date.parse(today) + 29 * 24 * 60 * 60 * 1000,
  ).toLocaleDateString("en-CA", { timeZone: "Asia/Bangkok" });
  const field = "field";

  return (
    <>
      <form method="get" className="card mt-6 flex flex-col gap-4 p-5">
        <label className="label">
          ช่าง
          <select
            name="staff"
            required
            defaultValue={query.data?.staff}
            className={field}
          >
            {staff.data.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <label className="label">
          บริการ
          <select
            name="service"
            required
            defaultValue={query.data?.service}
            className={field}
          >
            {services.data.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} - {s.price} บาท ({s.duration_min} นาที)
              </option>
            ))}
          </select>
        </label>
        <label className="label">
          วันที่
          <input
            type="date"
            name="date"
            required
            min={today}
            max={lastDay}
            defaultValue={query.data?.date ?? today}
            className={field}
          />
        </label>
        <button className="btn-secondary">
          ดูเวลาว่าง
        </button>
      </form>

      {slots?.error && (
        <p className="error mt-4">{slots.error.message}</p>
      )}
      {query.success && slots?.data && (
        <SlotForm
          key={`${query.data.staff}-${query.data.service}-${query.data.date}`}
          staffId={query.data.staff}
          serviceId={query.data.service}
          slots={slots.data.map((s: { slot_start: string }) => s.slot_start)}
        />
      )}
    </>
  );
}
