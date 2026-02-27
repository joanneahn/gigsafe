import type { NextConfig } from "next";

const isProd = !!process.env.GITHUB_ACTIONS;

const nextConfig: NextConfig = {
  output: "export",
  basePath: isProd ? "/gigsafe" : "",
  assetPrefix: isProd ? "/gigsafe" : "",
  trailingSlash: true,
  env: {
    NEXT_PUBLIC_BASE_PATH: isProd ? "/gigsafe" : "",
  },
  experimental: {
    typedRoutes: false,
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;
