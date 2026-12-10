import type { NextConfig } from "next";
import { RETAILER_IMAGE_HOSTS } from "./lib/imageHosts";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    // Load images straight from retailer CDNs (see lib/imageLoader.ts): the
    // Vercel optimizer returns 402 once its monthly quota is used up.
    loader: "custom",
    loaderFile: "./lib/imageLoader.ts",
    remotePatterns: RETAILER_IMAGE_HOSTS.map((hostname) => ({ protocol: "https", hostname })),
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
