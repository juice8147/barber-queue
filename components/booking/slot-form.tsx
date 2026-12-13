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
    <div className="mt-8">
      {slots.length === 0 ? (
        <p className="text-sm">ไม่มีเวลาว่างในวันนี้</p>
      ) : (
        <form action={formAction} className="flex flex-col gap-4">
          <input type="hidden" name="staffId" value={staffId} />
          <input type="hidden" name="serviceId" value={serviceId} />

          <fieldset>
            <legend className="text-sm">เวลาว่าง</legend>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {slots.map((slot) => (
                <label
                  key={slot}
                  className="flex items-center gap-2 rounded border border-zinc-300 px-3 py-2 text-sm"
                >
                  <input type="radio" name="startAt" value={slot} required />
                  {timeFormat.format(new Date(slot))}
                </label>
              ))}
            </div>
          </fieldset>

          <label className="flex flex-col gap-1 text-sm">
            ชื่อผู้จอง
            <input
              name="customerName"
              required
              maxLength={100}
              autoComplete="name"
              className="rounded border border-zinc-300 px-3 py-2"
            />
          </label>

          <button
            type="submit"
            disabled={pending}
            className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
          >
            {pending ? "รอสักครู่..." : "ยืนยันการจอง"}
          </button>
        </form>
      )}

      {state.error && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {state.error}
        </p>
      )}
      {state.success && (
        <div className="mt-4 flex flex-col gap-3">
          <p role="status" className="text-sm text-green-700">
            {state.success}
          </p>
          <Link
            href="/my-bookings"
            className="rounded border border-black px-4 py-2 text-center"
          >
            ดูคิวของฉัน
          </Link>
        </div>
      )}
    </div>
  );
}
