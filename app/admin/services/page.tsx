import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminForm } from "@/components/dashboard/admin-form";
import { createClient } from "@/lib/supabase/server";
import { saveService } from "../actions";

export default function AdminServicesPage() {
  return (
    <main className="mx-auto w-full max-w-sm p-8">
      <h1 className="text-2xl font-semibold">จัดการบริการ</h1>
      <Link href="/" className="mt-2 inline-block text-sm underline">
        กลับหน้าแรก
      </Link>
      <Suspense fallback={<p className="mt-4">กำลังโหลด...</p>}>
        <Services />
      </Suspense>
    </main>
  );
}

async function Services() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (auth?.claims?.app_metadata?.role !== "admin") redirect("/");

  const { data, error } = await supabase
    .from("services")
    .select("id, name, price, duration_min")
    .order("id");
  if (error) return <p className="mt-4 text-red-600">โหลดข้อมูลไม่สำเร็จ</p>;

  return (
    <div className="mt-4 flex flex-col gap-3">
      {data.map((s) => (
        <AdminForm key={s.id} id={s.id} action={saveService}>
          <Fields service={s} />
        </AdminForm>
      ))}
      <h2 className="mt-4 font-medium">เพิ่มบริการใหม่</h2>
      {/* key เปลี่ยนเมื่อเพิ่มสำเร็จ ฟอร์มจะถูกล้าง */}
      <AdminForm key={`new-${data.length}`} action={saveService}>
        <Fields />
      </AdminForm>
    </div>
  );
}

function Fields({
  service,
}: {
  service?: { name: string; price: number; duration_min: number };
}) {
  const field = "rounded border border-zinc-300 px-3 py-2";

  return (
    <>
      <label className="flex flex-col gap-1 text-sm">
        ชื่อบริการ
        <input
          name="name"
          required
          maxLength={100}
          defaultValue={service?.name}
          className={field}
        />
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1 text-sm">
          ราคา (บาท)
          <input
            name="price"
            type="number"
            required
            min={0}
            defaultValue={service?.price}
            className={field}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          เวลา (นาที)
          <input
            name="duration_min"
            type="number"
            required
            min={1}
            max={480}
            defaultValue={service?.duration_min ?? 30}
            className={field}
          />
        </label>
      </div>
    </>
  );
}
