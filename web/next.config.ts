import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow large product photos from phone camera
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
};

export default nextConfig;
