import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminForm } from "@/components/dashboard/admin-form";
import { createClient } from "@/lib/supabase/server";
import { saveStaff } from "../actions";

export default function AdminStaffPage() {
  return (
    <main className="mx-auto w-full max-w-sm p-8">
      <h1 className="text-2xl font-semibold">จัดการช่าง</h1>
      <Link href="/" className="mt-2 inline-block text-sm underline">
        กลับหน้าแรก
      </Link>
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
  if (error) return <p className="mt-4 text-red-600">โหลดข้อมูลไม่สำเร็จ</p>;

  return (
    <div className="mt-4 flex flex-col gap-3">
      {data.map((s) => (
        <AdminForm key={s.id} id={s.id} action={saveStaff}>
          <NameField name={s.name} />
        </AdminForm>
      ))}
      <h2 className="mt-4 font-medium">เพิ่มช่างใหม่</h2>
      {/* key เปลี่ยนเมื่อเพิ่มสำเร็จ ฟอร์มจะถูกล้าง */}
      <AdminForm key={`new-${data.length}`} action={saveStaff}>
        <NameField />
      </AdminForm>
    </div>
  );
}

function NameField({ name }: { name?: string }) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      ชื่อช่าง
      <input
        name="name"
        required
        maxLength={100}
        defaultValue={name}
        className="rounded border border-zinc-300 px-3 py-2"
      />
    </label>
  );
}
