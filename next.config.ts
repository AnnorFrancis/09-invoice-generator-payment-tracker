import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  output: "export",
  basePath: isProd ? "/09-invoice-generator-payment-tracker" : "",
  assetPrefix: isProd ? "/09-invoice-generator-payment-tracker/" : "",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
