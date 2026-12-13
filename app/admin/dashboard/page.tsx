import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const timeFormat = new Intl.DateTimeFormat("th-TH", {
  timeZone: "Asia/Bangkok",
  hour: "2-digit",
  minute: "2-digit",
});

export default function DashboardPage() {
  return (
    <main className="mx-auto w-full max-w-lg p-8">
      <h1 className="text-2xl font-semibold">สรุปคิววันนี้</h1>
      <Link href="/" className="mt-2 inline-block text-sm underline">
        กลับหน้าแรก
      </Link>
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

  if (error) return <p className="mt-4 text-red-600">โหลดข้อมูลไม่สำเร็จ</p>;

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
      <dl className="mt-4 grid grid-cols-3 gap-2">
        {stats.map((s) => (
          <div key={s.label} className="rounded border border-zinc-300 p-3">
            <dt className="text-xs text-zinc-500">{s.label}</dt>
            <dd className="text-2xl font-semibold">{s.value}</dd>
          </div>
        ))}
      </dl>

      {booked.length === 0 ? (
        <p className="mt-4">วันนี้ยังไม่มีคิว</p>
      ) : (
        <ul className="mt-4 flex flex-col gap-2">
          {booked.map((b) => (
            <li
              key={b.id}
              className="rounded border border-zinc-300 p-3 text-sm"
            >
              <span className="font-medium">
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
