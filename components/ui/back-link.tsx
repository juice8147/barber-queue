"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// ปุ่มกลับหน้าแรก ไม่ต้องแสดงตอนอยู่หน้าแรกแล้ว
export function BackLink() {
  if (usePathname() === "/") return null;

  return (
    <Link href="/" className="rounded-md border border-white/40 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:border-gold hover:text-gold">
      ← กลับหน้าแรก
    </Link>
  );
}
