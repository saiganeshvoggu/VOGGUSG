import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/env";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/about", "/skills", "/experience", "/projects", "/certifications", "/education", "/personal-projects", "/contact", "/privacy"].map((p) => ({ url: `${siteUrl}${p}` }));
}
