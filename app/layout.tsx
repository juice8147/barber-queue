import type { Metadata } from "next";
import { Chonburi, Noto_Sans_Thai } from "next/font/google";
import Link from "next/link";
import { BackLink } from "@/components/ui/back-link";
import "./globals.css";

const thai = Noto_Sans_Thai({
  variable: "--font-thai",
  subsets: ["thai", "latin"],
});

// ฟอนต์หัวข้อ สไตล์ป้ายร้าน
const sign = Chonburi({
  variable: "--font-sign",
  weight: "400",
  subsets: ["thai", "latin"],
});

export const metadata: Metadata = {
  title: "จองคิวร้านตัดผม",
  description: "จองคิว ดูคิว และยกเลิกคิวร้านตัดผมออนไลน์",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="th" className={`${thai.variable} ${sign.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <header className="flex min-h-16 items-center justify-between bg-brand px-5 py-3">
          <Link href="/" className="font-display text-xl text-gold">
            ร้านตัดผม
          </Link>
          <BackLink />
        </header>
        <div className="pole" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
