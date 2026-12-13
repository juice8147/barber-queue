import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AdminForm } from "@/components/dashboard/admin-form";
import { createClient } from "@/lib/supabase/server";
import { saveStaff } from "../actions";

export default function AdminStaffPage() {
  return (
    <main className="page max-w-sm">
      <h1 className="title">จัดการช่าง</h1>
      <Suspense fallback={<p className="mt-4">กำลังโหลด...</p>}>
        <Staff />
      </Suspense>
    </main>
  );
}

async function Staff() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (auth?.claims?.app_metadata?.role !== "admin") redirect("/");

  const { data, error } = await supabase
    .from("staff")
    .select("id, name")
    .order("id");
  if (error) return <p className="error mt-4">โหลดข้อมูลไม่สำเร็จ</p>;

  return (
    <div className="mt-6 flex flex-col gap-3">
      {data.map((s) => (
        <AdminForm key={s.id} id={s.id} action={saveStaff}>
          <NameField name={s.name} />
        </AdminForm>
      ))}
      <h2 className="mt-6 text-xl">เพิ่มช่างใหม่</h2>
      {/* key เปลี่ยนเมื่อเพิ่มสำเร็จ ฟอร์มจะถูกล้าง */}
      <AdminForm key={`new-${data.length}`} action={saveStaff}>
        <NameField />
      </AdminForm>
    </div>
  );
}

function NameField({ name }: { name?: string }) {
  return (
    <label className="label">
      ชื่อช่าง
      <input
        name="name"
        required
        maxLength={100}
        defaultValue={name}
        className="field"
      />
    </label>
  );
}
