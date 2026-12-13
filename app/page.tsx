import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { logout } from "./login/actions";

// cacheComponents เปิดอยู่: ส่วนที่อ่านข้อมูลสดต้องอยู่ใน <Suspense>
async function Content() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const email = auth?.claims?.email;

  if (!email) {
    return (
      <p className="mt-4 text-sm">
        <Link href="/login" className="underline">
          เข้าสู่ระบบ
        </Link>
      </p>
    );
  }

  return (
    <>
      <form action={logout} className="mt-2 flex items-center gap-3 text-sm">
        <span>ล็อกอินเป็น {String(email)}</span>
        <button className="underline">ออกจากระบบ</button>
      </form>
      <Link
        href="/booking"
        className="mt-6 inline-block rounded bg-black px-4 py-2 text-white"
      >
        จองคิว
      </Link>
      <Link href="/my-bookings" className="ml-4 text-sm underline">
        คิวของฉัน
      </Link>
      {auth?.claims?.app_metadata?.role === "admin" && (
        <nav className="mt-6 flex gap-4 text-sm">
          <span>admin:</span>
          <Link href="/admin/dashboard" className="underline">
            สรุปวันนี้
          </Link>
          <Link href="/admin/bookings" className="underline">
            คิวทั้งหมด
          </Link>
          <Link href="/admin/services" className="underline">
            บริการ
          </Link>
          <Link href="/admin/staff" className="underline">
            ช่าง
          </Link>
        </nav>
      )}
    </>
  );
}

export default function Home() {
  return (
    <main className="p-8">
      <h1 className="text-2xl font-semibold">ร้านตัดผม</h1>
      <Suspense fallback={<p className="mt-4">กำลังโหลด...</p>}>
        <Content />
      </Suspense>
    </main>
  );
}
