import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AdminForm } from "@/components/dashboard/admin-form";
import { createClient } from "@/lib/supabase/server";
import { saveService } from "../actions";

export default function AdminServicesPage() {
  return (
    <main className="page max-w-sm">
      <h1 className="title">จัดการบริการ</h1>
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
  if (error) return <p className="error mt-4">โหลดข้อมูลไม่สำเร็จ</p>;

  return (
    <div className="mt-6 flex flex-col gap-3">
      {data.map((s) => (
        <AdminForm key={s.id} id={s.id} action={saveService}>
          <Fields service={s} />
        </AdminForm>
      ))}
      <h2 className="mt-6 text-xl">เพิ่มบริการใหม่</h2>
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
  const field = "field";

  return (
    <>
      <label className="label">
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
        <label className="label">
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
        <label className="label">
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
