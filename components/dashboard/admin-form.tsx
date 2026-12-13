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
      className="card flex flex-col gap-3"
    >
      {id !== undefined && <input type="hidden" name="id" value={id} />}
      {children}
      <div className="flex items-center justify-between gap-4">
        <button
          type="submit"
          disabled={pending}
          className="btn-primary text-sm"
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
            className="link-danger"
          >
            ลบ
          </button>
        )}
      </div>
      {state.error && (
        <p role="alert" className="error">
          {state.error}
        </p>
      )}
      {state.success && (
        <p role="status" className="success">
          {state.success}
        </p>
      )}
    </form>
  );
}
