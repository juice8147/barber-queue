import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { logout } from "./login/actions";

const steps = [
  "เข้าสู่ระบบหรือสมัครสมาชิก",
  "เลือกช่าง บริการ วันและเวลา",
  "ใส่ชื่อแล้วยืนยันการจอง",
];

const adminLinks = [
  { href: "/admin/dashboard", label: "สรุปวันนี้" },
  { href: "/admin/bookings", label: "คิวทั้งหมด" },
  { href: "/admin/services", label: "บริการ" },
  { href: "/admin/staff", label: "ช่าง" },
];

// cacheComponents เปิดอยู่: ส่วนที่อ่านข้อมูลสดต้องอยู่ใน <Suspense>
async function Content() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const email = auth?.claims?.email;

  if (!email) {
    return (
      <>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/login" className="btn-primary">
            เข้าสู่ระบบ
          </Link>
          <Link href="/register" className="btn-secondary">
            สมัครสมาชิก
          </Link>
        </div>
        <section className="mt-10">
          <h2 className="text-2xl">จองคิว 3 ขั้นตอน</h2>
          <ol className="card mt-3 divide-y divide-line py-1">
            {steps.map((step, i) => (
              <li key={step} className="flex items-center gap-3 py-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand font-semibold text-gold">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
          <p className="mt-3 text-sm text-muted">
            เข้าสู่ระบบเพื่อดูบริการและราคา
          </p>
        </section>
      </>
    );
  }

  // อ่านอย่างเดียว: ตาราง services ให้เฉพาะคนที่ล็อกอินอ่าน
  const { data: services, error } = await supabase
    .from("services")
    .select("id, name, price, duration_min")
    .order("id");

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

      <section className="mt-10">
        <h2 className="text-2xl">บริการและราคา</h2>
        {error ? (
          <p className="error mt-3">โหลดรายการบริการไม่สำเร็จ</p>
        ) : services.length === 0 ? (
          <p className="mt-3 text-muted">ยังไม่มีบริการ</p>
        ) : (
          <ul className="card mt-3 divide-y divide-line py-1">
            {services.map((s) => (
              <li
                key={s.id}
                className="flex items-center justify-between gap-4 py-3"
              >
                <div>
                  <p className="font-semibold">{s.name}</p>
                  <p className="text-sm text-muted">{s.duration_min} นาที</p>
                </div>
                <p className="shrink-0 text-lg font-semibold text-brand">
                  {s.price} บาท
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <form
        action={logout}
        className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line pt-4 text-sm text-muted"
      >
        <span className="break-all">ล็อกอินเป็น {String(email)}</span>
        <button className="link">ออกจากระบบ</button>
      </form>

      {auth?.claims?.app_metadata?.role === "admin" && (
        <nav className="mt-10 border-t-4 border-brand pt-5">
          <h2 className="text-xl">จัดการร้าน</h2>
          <p className="text-sm text-muted">เฉพาะ admin</p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {adminLinks.map((l) => (
              <Link key={l.href} href={l.href} className="btn-secondary">
                {l.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </>
  );
}

export default function Home() {
  return (
    <main className="page max-w-lg">
      <h1 className="text-4xl leading-snug sm:text-5xl">จองคิวตัดผม</h1>
      <p className="mt-3 text-muted">
        เลือกช่างและเวลาที่สะดวก ไม่ต้องนั่งรอหน้าร้าน
      </p>
      <Suspense fallback={<p className="mt-4">กำลังโหลด...</p>}>
        <Content />
      </Suspense>
    </main>
  );
}
