import { ActionForm } from "@/components/admin";
import { isSupabaseConfigured } from "@/lib/env";
import { login } from "../actions";

export default async function Login({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const { denied } = await searchParams;
  return (
    <main className="mx-auto max-w-sm py-16">
      <h1 className="mb-6 text-3xl font-bold">Admin sign in</h1>
      {denied && <p role="alert" className="mb-4 text-accent-text">That account does not have admin access.</p>}
      {!isSupabaseConfigured && <p role="note" className="mb-4 rounded-md border border-accent p-4">Supabase is not configured, so sign-in is unavailable. See README.md.</p>}
      <ActionForm action={login} submit="Sign in">
        <label className="block font-medium">Email<input className="field" name="email" type="email" required autoComplete="username" /></label>
        <label className="block font-medium">Password<input className="field" name="password" type="password" required autoComplete="current-password" /></label>
      </ActionForm>
    </main>
  );
}
