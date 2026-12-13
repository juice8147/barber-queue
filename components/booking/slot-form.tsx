"use client";

import { useActionState } from "react";
import Link from "next/link";
import { createBooking } from "@/features/booking/actions";

type Props = {
  staffId: number;
  serviceId: number;
  slots: string[];
};

const timeFormat = new Intl.DateTimeFormat("th-TH", {
  timeZone: "Asia/Bangkok",
  hour: "2-digit",
  minute: "2-digit",
});

// เลือกเวลาว่าง ใส่ชื่อ แล้วจอง
export function SlotForm({ staffId, serviceId, slots }: Props) {
  const [state, formAction, pending] = useActionState(createBooking, {});

  return (
    <div className="mt-6">
      {slots.length === 0 ? (
        <p className="card text-sm">ไม่มีเวลาว่างในวันนี้</p>
      ) : (
        <form action={formAction} className="card flex flex-col gap-4 p-5">
          <input type="hidden" name="staffId" value={staffId} />
          <input type="hidden" name="serviceId" value={serviceId} />

          <fieldset>
            <legend className="text-sm font-medium">เวลาว่าง</legend>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {slots.map((slot) => (
                <label
                  key={slot}
                  className="slot"
                >
                  <input type="radio" name="startAt" value={slot} required />
                  {timeFormat.format(new Date(slot))}
                </label>
              ))}
            </div>
          </fieldset>

          <label className="label">
            ชื่อผู้จอง
            <input
              name="customerName"
              required
              maxLength={100}
              autoComplete="name"
              className="field"
            />
          </label>

          <button
            type="submit"
            disabled={pending}
            className="btn-primary"
          >
            {pending ? "รอสักครู่..." : "ยืนยันการจอง"}
          </button>
        </form>
      )}

      {state.error && (
        <p role="alert" className="error mt-4">
          {state.error}
        </p>
      )}
      {state.success && (
        <div className="mt-4 flex flex-col gap-3">
          <p role="status" className="success">
            {state.success}
          </p>
          <Link
            href="/my-bookings"
            className="btn-secondary"
          >
            ดูคิวของฉัน
          </Link>
        </div>
      )}
    </div>
  );
}
