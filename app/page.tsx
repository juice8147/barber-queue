import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { logout } from "./login/actions";

// หน้าทดสอบชั่วคราว: โชว์ผู้ใช้ และลองอ่านตาราง services (ลบทิ้งภายหลัง)
// cacheComponents เปิดอยู่: ส่วนที่อ่านข้อมูลสดต้องอยู่ใน <Suspense>
async function Content() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const email = auth?.claims?.email;
  const { data, error } = await supabase.from("services").select("*");

  return (
    <>
      {email ? (
        <form action={logout} className="mt-2 flex items-center gap-3 text-sm">
          <span>ล็อกอินเป็น {String(email)}</span>
          <button className="underline">ออกจากระบบ</button>
        </form>
      ) : (
        <p className="mt-2 text-sm">
          <Link href="/login" className="underline">
            เข้าสู่ระบบ
          </Link>
        </p>
      )}
      {error ? (
        <p className="mt-4 text-red-600">Error: {error.message}</p>
      ) : (
        <pre className="mt-4">{JSON.stringify(data, null, 2)}</pre>
      )}
    </>
  );
}

export default function Home() {
  return (
    <main className="p-8">
      <h1 className="text-2xl font-semibold">ทดสอบ Supabase</h1>
      <Suspense fallback={<p className="mt-4">กำลังโหลด...</p>}>
        <Content />
      </Suspense>
    </main>
  );
}
