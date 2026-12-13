"use client";

import { useActionState } from "react";

export type AuthState = { error?: string };

type Props = {
  action: (prev: AuthState, formData: FormData) => Promise<AuthState>;
  submitLabel: string;
};

// ฟอร์มอีเมล + รหัสผ่าน ใช้ร่วมกันทั้งหน้า login และ register
export function AuthForm({ action, submitLabel }: Props) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="card mt-6 flex flex-col gap-4 p-5">
      <label className="label">
        อีเมล
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          className="field"
        />
      </label>
      <label className="label">
        รหัสผ่าน
        <input
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="current-password"
          className="field"
        />
      </label>
      {state.error && (
        <p role="alert" className="error">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="btn-primary"
      >
        {pending ? "รอสักครู่..." : submitLabel}
      </button>
    </form>
  );
}
