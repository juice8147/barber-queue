import Link from "next/link";
import { AuthForm } from "@/components/ui/auth-form";
import { login } from "./actions";

export default function LoginPage() {
  return (
    <main className="page max-w-sm">
      <h1 className="title">เข้าสู่ระบบ</h1>
      <AuthForm action={login} submitLabel="เข้าสู่ระบบ" />
      <p className="mt-5 text-center text-sm">
        ยังไม่มีบัญชี?{" "}
        <Link href="/register" className="link">
          สมัครสมาชิก
        </Link>
      </p>
    </main>
  );
}
