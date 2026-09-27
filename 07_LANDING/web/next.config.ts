import createNextIntlPlugin from 'next-intl/plugin';
import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Pins the workspace root, otherwise Turbopack walks up out of the repo
  // looking for a lockfile and warns about it.
  turbopack: { root: path.dirname(fileURLToPath(import.meta.url)) },
  async redirects() {
    return [
      {
        source: "/dashboard/requirement",
        destination: "/dashboard",
        permanent: true,
      },
      {
        source: "/requirement",
        destination: "/dashboard",
        permanent: true,
      },
      {
        source: "/requirements",
        destination: "/dashboard",
        permanent: true,
      },
    ];
  },
};

export default withNextIntl(nextConfig);
