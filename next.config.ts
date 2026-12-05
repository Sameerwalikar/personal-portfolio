import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  outputFileTracingRoot: path.join(process.cwd()),
  images: {
    qualities: [75, 90, 95],
  },
  compiler: {
    styledComponents: true,
  },
};

export default nextConfig;
