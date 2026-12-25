import type { NextConfig } from "next";

if (process.env.VERCEL && !process.env.NEXT_PUBLIC_API_URL) {
  throw new Error("Set NEXT_PUBLIC_API_URL in the Vercel project, otherwise the menu cannot load.");
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
};

export default nextConfig;
