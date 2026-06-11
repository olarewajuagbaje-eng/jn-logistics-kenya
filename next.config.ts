import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  experimental: { typedRoutes: true },
  env: {
    N8N_BASE_URL: process.env.N8N_BASE_URL || "https://your-n8n-instance.com",
  },
};
export default nextConfig;
