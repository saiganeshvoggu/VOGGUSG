"use client";
import { startTransition, useActionState, useEffect, useRef, useState, useTransition } from "react";
import type { FormState } from "@/app/admin/actions";

const Status = ({ state }: { state: FormState }) => (
  <p role="status" className={`text-sm font-semibold ${state.ok ? "" : "text-accent-text"}`}>{state.message}</p>
);

export function ActionForm({
  action,
  children,
  submit,
  resetOnOk = false,
}: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  children: React.ReactNode;
  submit: string;
  resetOnOk?: boolean;
}) {
  const [state, run, pending] = useActionState<FormState, FormData>(action, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok && resetOnOk) ref.current?.reset();
  }, [state, resetOnOk]);
  return (
    <form
      ref={ref}
      className="space-y-4"
      // Submitting by hand keeps what was typed when validation fails.
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => run(data));
      }}
    >
      {children}
      <button className="btn-primary" disabled={pending}>{pending ? "Working…" : submit}</button>
      <Status state={state} />
    </form>
  );
}

export function ActionButton({ action, label, confirm: question }: { action: () => Promise<FormState>; label: string; confirm: string }) {
  const [pending, start] = useTransition();
  const [state, setState] = useState<FormState>({});
  return (
    <div>
      <button
        type="button"
        className="btn-ghost text-sm"
        disabled={pending}
        onClick={() => {
          if (window.confirm(question)) start(async () => setState(await action()));
        }}
      >
        {label}
      </button>
      {!state.ok && <Status state={state} />}
    </div>
  );
}
