import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  // Keep agent instructions in the workspace's root AGENTS.md.
  agentRules: false,
};

export default nextConfig;
