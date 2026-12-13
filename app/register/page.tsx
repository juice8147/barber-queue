import Link from "next/link";
import { AuthForm } from "@/components/ui/auth-form";
import { register } from "./actions";

export default function RegisterPage() {
  return (
    <main className="page max-w-sm">
      <h1 className="title">สมัครสมาชิก</h1>
      <AuthForm action={register} submitLabel="สมัครสมาชิก" />
      <p className="mt-5 text-center text-sm">
        มีบัญชีแล้ว?{" "}
        <Link href="/login" className="link">
          เข้าสู่ระบบ
        </Link>
      </p>
    </main>
  );
}
