import { ActionButton } from "@/components/admin";
import { requireAdmin } from "@/lib/auth";
import { deleteMessage } from "../../actions";

export default async function Messages() {
  const db = await requireAdmin();
  const { data, error } = await db.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(100);
  if (error) throw new Error(error.message);
  return (
    <div className="max-w-3xl">
      <h1 className="mb-6 text-3xl font-bold">Messages</h1>
      {data.length === 0 && <p className="text-muted">No messages yet. They appear here when someone uses the contact form.</p>}
      {data.map((m) => (
        <article key={m.id} className="space-y-3 border-t border-line py-5">
          <h2 className="text-xl font-semibold">{m.subject}</h2>
          <p className="text-sm text-muted">
            {m.name}, <a className="link" href={`mailto:${m.email}`}>{m.email}</a>, {new Date(m.created_at).toLocaleString("en-GB", { timeZone: "Asia/Kolkata" })}
          </p>
          <p className="whitespace-pre-wrap break-words">{m.message}</p>
          <ActionButton action={deleteMessage.bind(null, m.id)} label="Delete message" confirm="Delete this message?" />
        </article>
      ))}
    </div>
  );
}
