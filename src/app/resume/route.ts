import { readFile } from "node:fs/promises";
import path from "node:path";
import { getContent } from "@/lib/content";
import { serviceClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const { settings } = await getContent();
  let body: ArrayBuffer | Uint8Array<ArrayBuffer>;
  if (settings.resume_path) {
    const db = serviceClient();
    const file = db && (await db.storage.from("resume").download(settings.resume_path));
    // Do not silently serve an older resume if the uploaded one cannot be read.
    if (!file || file.error) return new Response("Resume is temporarily unavailable.", { status: 503 });
    body = await file.data.arrayBuffer();
  } else {
    body = new Uint8Array(await readFile(path.join(process.cwd(), "assets", "resume.pdf")));
  }
  const filename = `${settings.name.replace(/[^A-Za-z0-9]+/g, "-")}-Resume.pdf`;
  return new Response(body, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
