import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // pdf-parse uses dynamic require() calls that Turbopack can't statically resolve.
  // Marking it as external tells Next.js to skip bundling and use native Node.js require.
  serverExternalPackages: ['pdf-parse'],
};

export default nextConfig;
