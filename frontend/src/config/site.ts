const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;

/** Public address of the website, used for Google and link previews. Server-side only. */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || (vercelDomain ? `https://${vercelDomain}` : "http://localhost:8081");
