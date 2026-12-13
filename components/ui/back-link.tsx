"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// ปุ่มกลับหน้าแรก ไม่ต้องแสดงตอนอยู่หน้าแรกแล้ว
export function BackLink() {
  if (usePathname() === "/") return null;

  return (
    <Link href="/" className="rounded border border-zinc-300 px-3 py-1 text-sm">
      ← กลับหน้าแรก
    </Link>
  );
}
