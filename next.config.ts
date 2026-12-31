import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Package for AWS Lambda (scripts/lambda/build.sh). The image optimizer needs
  // native binaries for the server's platform, so images are served as they are.
  ...(process.env.LAMBDA_BUILD ? { output: "standalone" as const, images: { unoptimized: true } } : {}),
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
