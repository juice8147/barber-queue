import Link from "next/link";
import { AuthForm } from "@/components/ui/auth-form";
import { login } from "./actions";

export default function LoginPage() {
  return (
    <main className="mx-auto max-w-sm p-8">
      <h1 className="text-2xl font-semibold">เข้าสู่ระบบ</h1>
      <AuthForm action={login} submitLabel="เข้าสู่ระบบ" />
      <p className="mt-4 text-sm">
        ยังไม่มีบัญชี?{" "}
        <Link href="/register" className="underline">
          สมัครสมาชิก
        </Link>
      </p>
    </main>
  );
}
