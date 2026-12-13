"use client";

import { useActionState, type ReactNode } from "react";

export type AdminState = { error?: string; success?: string };

type Props = {
  action: (prev: AdminState, formData: FormData) => Promise<AdminState>;
  id?: number;
  children: ReactNode;
};

// ฟอร์ม 1 แถว: มี id = บันทึก/ลบ, ไม่มี id = เพิ่มใหม่
export function AdminForm({ action, id, children }: Props) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form
      action={formAction}
      className="flex flex-col gap-2 rounded border border-zinc-300 p-3"
    >
      {id !== undefined && <input type="hidden" name="id" value={id} />}
      {children}
      <div className="flex gap-4">
        <button
          type="submit"
          disabled={pending}
          className="rounded bg-black px-4 py-2 text-sm text-white disabled:opacity-50"
        >
          {id === undefined ? "เพิ่ม" : "บันทึก"}
        </button>
        {id !== undefined && (
          <button
            type="submit"
            name="intent"
            value="delete"
            formNoValidate
            disabled={pending}
            onClick={(e) => {
              if (!confirm("ลบรายการนี้ใช่ไหม")) e.preventDefault();
            }}
            className="text-sm text-red-600 underline disabled:opacity-50"
          >
            ลบ
          </button>
        )}
      </div>
      {state.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}
      {state.success && (
        <p role="status" className="text-sm text-green-700">
          {state.success}
        </p>
      )}
    </form>
  );
}
