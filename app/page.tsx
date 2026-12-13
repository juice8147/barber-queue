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
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/login" className="btn-primary">
          เข้าสู่ระบบ
        </Link>
        <Link href="/register" className="btn-secondary">
          สมัครสมาชิก
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/booking" className="btn-primary sm:px-10">
          จองคิว
        </Link>
        <Link href="/my-bookings" className="btn-secondary">
          คิวของฉัน
        </Link>
      </div>
      {auth?.claims?.app_metadata?.role === "admin" && (
        <nav className="card mt-10 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
          <span className="font-semibold text-muted">สำหรับ admin</span>
          <Link href="/admin/dashboard" className="link">
            สรุปวันนี้
          </Link>
          <Link href="/admin/bookings" className="link">
            คิวทั้งหมด
          </Link>
          <Link href="/admin/services" className="link">
            บริการ
          </Link>
          <Link href="/admin/staff" className="link">
            ช่าง
          </Link>
        </nav>
      )}
      <form
        action={logout}
        className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line pt-4 text-sm text-muted"
      >
        <span className="break-all">ล็อกอินเป็น {String(email)}</span>
        <button className="link">ออกจากระบบ</button>
      </form>
    </>
  );
}

export default function Home() {
  return (
    <main className="page max-w-lg">
      <h1 className="text-4xl leading-snug sm:text-5xl">จองคิวตัดผม</h1>
      <p className="mt-3 text-muted">เลือกช่างและเวลาที่สะดวก ไม่ต้องนั่งรอหน้าร้าน</p>
      <Suspense fallback={<p className="mt-4">กำลังโหลด...</p>}>
        <Content />
      </Suspense>
    </main>
  );
}
