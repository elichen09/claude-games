import type { NextConfig } from "next";
import { GAMES } from "./src/games/registry";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Games that are their own page in public/ still answer at /games/<slug>.
  redirects: async () =>
    GAMES.flatMap((g) => (g.href ? [`/games/${g.slug}`, `/${g.slug}`].map((source) => ({ source, destination: g.href!, permanent: false })) : [])),
};

export default nextConfig;
