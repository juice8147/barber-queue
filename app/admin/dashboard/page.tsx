import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const timeFormat = new Intl.DateTimeFormat("th-TH", {
  timeZone: "Asia/Bangkok",
  hour: "2-digit",
  minute: "2-digit",
});

export default function DashboardPage() {
  return (
    <main className="page max-w-lg">
      <h1 className="title">สรุปคิววันนี้</h1>
      <Suspense fallback={<p className="mt-4">กำลังโหลด...</p>}>
        <Summary />
      </Suspense>
    </main>
  );
}

async function Summary() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (auth?.claims?.app_metadata?.role !== "admin") redirect("/");

  // ช่วง "วันนี้" ตามเวลาไทย
  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Bangkok",
  });
  const start = new Date(`${today}T00:00:00+07:00`);
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);

  const { data, error } = await supabase
    .from("booking")
    .select(
      "id, customer_name, start_at, status, services(name, price), staff(name)",
    )
    .gte("start_at", start.toISOString())
    .lt("start_at", end.toISOString())
    .order("start_at")
    .overrideTypes<
      {
        id: number;
        customer_name: string;
        start_at: string;
        status: "booked" | "cancelled";
        services: { name: string; price: number };
        staff: { name: string };
      }[],
      { merge: false }
    >();

  if (error) return <p className="error mt-4">โหลดข้อมูลไม่สำเร็จ</p>;

  const booked = data.filter((b) => b.status === "booked");
  const stats = [
    { label: "คิวที่จอง", value: booked.length },
    { label: "ยกเลิก", value: data.length - booked.length },
    {
      // คิดจากราคาปัจจุบันของบริการ
      label: "รายได้คาดการณ์ (บาท)",
      value: booked.reduce((sum, b) => sum + b.services.price, 0),
    },
  ];

  return (
    <>
      <dl className="mt-6 grid grid-cols-3 divide-x divide-white/20 rounded-lg bg-brand text-white">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col justify-between gap-1 p-4">
            <dt className="text-xs text-white/80">{s.label}</dt>
            <dd className="font-display text-3xl text-gold">{s.value}</dd>
          </div>
        ))}
      </dl>

      {booked.length === 0 ? (
        <p className="mt-4">วันนี้ยังไม่มีคิว</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-2">
          {booked.map((b) => (
            <li key={b.id} className="card text-sm">
              <span className="mr-2 text-base font-semibold text-brand">
                {timeFormat.format(new Date(b.start_at))}
              </span>{" "}
              {b.customer_name}: {b.services.name} กับ{b.staff.name}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
