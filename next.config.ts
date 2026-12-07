import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* PERUBAHAN: Izinkan host LAN CARAKA memuat aset development Next.js. */
  allowedDevOrigins: ["192.168.56.1"],
  cacheComponents: true,
  partialPrefetching: true,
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
