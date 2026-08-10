import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sortie standalone : permet le déploiement conteneurisé (Dockerfile) sans node_modules
  output: "standalone",
};

export default nextConfig;
