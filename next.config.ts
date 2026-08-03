import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // Avoid picking parent knowledge-assistant lockfile as monorepo root
  outputFileTracingRoot: path.join(__dirname),
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value:
              "frame-ancestors 'self' http://localhost:5174 http://127.0.0.1:5174 http://localhost:5173 http://127.0.0.1:5173 https://*.vercel.app",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
