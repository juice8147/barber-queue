import { Suspense } from "react";
import Link from "next/link";
import { CancelButton } from "@/components/booking/cancel-button";
import { createClient } from "@/lib/supabase/server";

const dateFormat = new Intl.DateTimeFormat("th-TH", {
  timeZone: "Asia/Bangkok",
  dateStyle: "medium",
  timeStyle: "short",
});

export default function MyBookingsPage() {
  return (
    <main className="page max-w-sm">
      <h1 className="title">คิวของฉัน</h1>
      <Link href="/booking" className="link mt-2 inline-block text-sm">
        จองคิวเพิ่ม
      </Link>
      <Suspense fallback={<p className="mt-4">กำลังโหลด...</p>}>
        <Bookings />
      </Suspense>
    </main>
  );
}

async function Bookings() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) return <p className="mt-4">กรุณาเข้าสู่ระบบ</p>;

  // กรอง user_id เอง เพราะ RLS ให้ admin เห็นทุกคิว
  const { data, error } = await supabase
    .from("booking")
    .select("id, customer_name, start_at, status, services(name), staff(name)")
    .eq("user_id", userId)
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
            {b.services.name} กับ{b.staff.name} (ชื่อผู้จอง: {b.customer_name})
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
