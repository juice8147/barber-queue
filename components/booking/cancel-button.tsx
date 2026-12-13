"use client";

import { useActionState } from "react";
import { cancelBooking } from "@/features/booking/actions";

export function CancelButton({ bookingId }: { bookingId: number }) {
  const [state, formAction, pending] = useActionState(cancelBooking, {});

  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        if (!confirm("ยกเลิกคิวนี้ใช่ไหม")) e.preventDefault();
      }}
      className="mt-2"
    >
      <input type="hidden" name="bookingId" value={bookingId} />
      <button
        type="submit"
        disabled={pending}
        className="text-sm text-red-600 underline disabled:opacity-50"
      >
        {pending ? "กำลังยกเลิก..." : "ยกเลิกคิว"}
      </button>
      {state.error && (
        <p role="alert" className="mt-1 text-sm text-red-600">
          {state.error}
        </p>
      )}
    </form>
  );
}
