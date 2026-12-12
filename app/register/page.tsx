import Link from "next/link";
import { AuthForm } from "@/components/ui/auth-form";
import { register } from "./actions";

export default function RegisterPage() {
  return (
    <main className="mx-auto max-w-sm p-8">
      <h1 className="text-2xl font-semibold">สมัครสมาชิก</h1>
      <AuthForm action={register} submitLabel="สมัครสมาชิก" />
      <p className="mt-4 text-sm">
        มีบัญชีแล้ว?{" "}
        <Link href="/login" className="underline">
          เข้าสู่ระบบ
        </Link>
      </p>
    </main>
  );
}
