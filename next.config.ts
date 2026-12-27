import type { NextConfig } from "next";
const config: NextConfig = {
  reactStrictMode: false,
  async redirects() {
    return [
      "index",
      "admin",
      "bank",
      "business",
      "dashboard",
      "store",
      "plan",
    ].map((page) => ({
      source: "/" + page + ".html",
      destination: page === "index" ? "/" : "/" + page,
      permanent: true,
    }));
  },
};
export default config;
