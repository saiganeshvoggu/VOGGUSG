import { ImageResponse } from "next/og";
import { getContent } from "@/lib/content";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Portfolio preview card";
export const revalidate = 300;

export default async function OgImage() {
  const { settings: s } = await getContent();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: 80, background: "#17191c", color: "#fff" }}>
        <div style={{ width: 90, height: 90, background: "#f26a1b", marginBottom: 48 }} />
        <div style={{ fontSize: 84 }}>{s.name}</div>
        <div style={{ fontSize: 32, color: "#c6ccd2", marginTop: 20 }}>{s.headline}</div>
      </div>
    ),
    size,
  );
}
