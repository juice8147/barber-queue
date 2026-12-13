import type { Metadata } from "next";
import { Noto_Sans_Thai } from "next/font/google";
import Link from "next/link";
import { BackLink } from "@/components/ui/back-link";
import "./globals.css";

const thai = Noto_Sans_Thai({
  variable: "--font-thai",
  subsets: ["thai", "latin"],
});

export const metadata: Metadata = {
  title: "จองคิวร้านตัดผม",
  description: "จองคิว ดูคิว และยกเลิกคิวร้านตัดผมออนไลน์",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="th" className={`${thai.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <header className="flex items-center justify-between border-b border-zinc-200 px-8 py-3">
          <Link href="/" className="font-semibold">
            ร้านตัดผม
          </Link>
          <BackLink />
        </header>
        {children}
      </body>
    </html>
  );
}
