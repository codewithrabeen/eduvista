
"use client";

import { useActionState, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { EventFormState } from "./actions";

const initialState: EventFormState = {
  success: false,
  message: "",
};

type EventFormProps = {
  action: (
    prevState: EventFormState,
    formData: FormData
  ) => Promise<EventFormState>;
  children: ReactNode;
  buttonLabel: string;
};

export default function EventForm({
  action,
  children,
  buttonLabel,
}: EventFormProps) {
  const [state, formAction, isPending] = useActionState(
    action,
    initialState
  );

  const [showMessage, setShowMessage] = useState(false);

  useEffect(() => {
    if (isPending || !state.message) {
      setShowMessage(false);
      return;
    }

    setShowMessage(true);

    const timer = setTimeout(() => {
      setShowMessage(false);
    }, 4000);

    return () => clearTimeout(timer);
  }, [state.message, isPending]);

  return (
    <form action={formAction} className="space-y-6">
      {children}

      {showMessage && state.message && (
        <div
          className={`rounded-xl border p-4 text-sm font-medium ${
            state.success
              ? "border-green-200 bg-green-50 text-green-800"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {state.message}
        </div>
      )}

      <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-lg backdrop-blur">
        <p className="text-sm text-slate-500">
          {isPending
            ? "Saving your changes..."
            : "Remember to save your changes."}
        </p>

        <button
          type="submit"
          disabled={isPending}
          className="rounded-xl bg-[#14532D] px-7 py-3 font-semibold text-white shadow-sm transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Saving..." : buttonLabel}
        </button>
      </div>
    </form>
  );
}
