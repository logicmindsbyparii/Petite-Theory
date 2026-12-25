import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/shop", "/hampers", "/about", "/contact"].map((path) => ({
    url: new URL(path, SITE_URL).href,
  }));
}
