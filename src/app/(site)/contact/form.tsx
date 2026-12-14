"use client";
import { useActionState } from "react";
import { sendMessage, type ContactState } from "./actions";

const fields = [
  { name: "name", label: "Name", type: "text", max: 100, min: 2, auto: "name" },
  { name: "email", label: "Email", type: "email", max: 254, min: 5, auto: "email" },
  { name: "subject", label: "Subject", type: "text", max: 150, min: 3, auto: "off" },
] as const;

function FieldError({ name, text }: { name: string; text?: string }) {
  return text ? <span id={`${name}-error`} className="mt-1 block text-sm font-medium text-accent-text">{text}</span> : null;
}

export function ContactForm({ enabled }: { enabled: boolean }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendMessage, {});
  const error = (name: "name" | "email" | "subject" | "message") => state.errors?.[name]?.[0];
  const a11y = (name: Parameters<typeof error>[0]) => ({ "aria-invalid": !!error(name), "aria-describedby": error(name) ? `${name}-error` : undefined });
  const value = (name: string) => (state.ok ? "" : state.values?.[name]);
  return (
    <form action={action} className="space-y-5">
      {!enabled && <p role="note" className="rounded-md border border-accent p-4">The form is not connected yet. Please use the email address on this page.</p>}
      {fields.map((f) => (
        <label key={f.name} className="block font-medium">
          {f.label}
          <input className="field" name={f.name} type={f.type} required minLength={f.min} maxLength={f.max} autoComplete={f.auto} defaultValue={value(f.name)} {...a11y(f.name)} />
          <FieldError name={f.name} text={error(f.name)} />
        </label>
      ))}
      <label className="block font-medium">
        Message
        <textarea className="field" name="message" rows={6} required minLength={10} maxLength={4000} defaultValue={value("message")} {...a11y("message")} />
        <FieldError name="message" text={error("message")} />
      </label>
      <div aria-hidden className="absolute -left-[9999px]">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <button className="btn-primary" disabled={pending || !enabled}>{pending ? "Sending…" : "Send message"}</button>
      <p aria-live="polite" className={`font-semibold ${state.ok ? "" : "text-accent-text"}`}>{state.message}</p>
    </form>
  );
}
