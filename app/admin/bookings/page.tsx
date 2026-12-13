import { Suspense } from "react";
import { redirect } from "next/navigation";
import { CancelButton } from "@/components/booking/cancel-button";
import { createClient } from "@/lib/supabase/server";

const dateFormat = new Intl.DateTimeFormat("th-TH", {
  timeZone: "Asia/Bangkok",
  dateStyle: "medium",
  timeStyle: "short",
});

export default function AdminBookingsPage() {
  return (
    <main className="page max-w-lg">
      <h1 className="title">คิวทั้งหมด</h1>
      <Suspense fallback={<p className="mt-4">กำลังโหลด...</p>}>
        <Bookings />
      </Suspense>
    </main>
  );
}

async function Bookings() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  // proxy กันไว้แล้ว ตรวจซ้ำในหน้า ส่วนข้อมูลจริง RLS เป็นตัวกัน
  if (auth?.claims?.app_metadata?.role !== "admin") redirect("/");

  const { data, error } = await supabase
    .from("booking")
    .select("id, customer_name, start_at, status, services(name), staff(name)")
    .order("start_at", { ascending: false })
    .overrideTypes<
      {
        id: number;
        customer_name: string;
        start_at: string;
        status: "booked" | "cancelled";
        services: { name: string };
        staff: { name: string };
      }[],
      { merge: false }
    >();

  if (error) return <p className="error mt-4">โหลดคิวไม่สำเร็จ</p>;
  if (data.length === 0) return <p className="mt-4">ยังไม่มีคิว</p>;

  const now = new Date();

  return (
    <ul className="mt-4 flex flex-col gap-3">
      {data.map((b) => (
        <li key={b.id} className="card">
          <p className="text-lg font-semibold text-brand">{dateFormat.format(new Date(b.start_at))}</p>
          <p className="text-sm">
            {b.customer_name}: {b.services.name} กับ{b.staff.name}
          </p>
          {b.status === "cancelled" ? (
            <p className="mt-3 inline-block rounded-full bg-ground px-3 py-1 text-xs font-semibold text-muted">ยกเลิกแล้ว</p>
          ) : new Date(b.start_at) > now ? (
            <CancelButton bookingId={b.id} />
          ) : null}
        </li>
      ))}
    </ul>
  );
}
