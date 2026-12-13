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
      className="mt-3 border-t border-line pt-3"
    >
      <input type="hidden" name="bookingId" value={bookingId} />
      <button
        type="submit"
        disabled={pending}
        className="link-danger"
      >
        {pending ? "กำลังยกเลิก..." : "ยกเลิกคิว"}
      </button>
      {state.error && (
        <p role="alert" className="error mt-1">
          {state.error}
        </p>
      )}
    </form>
  );
}
