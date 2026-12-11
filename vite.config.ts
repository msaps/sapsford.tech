import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { readWorktreePort } from "./scripts/worktree-port.ts";

export default defineConfig(({ command }) => {
  const port = command === "serve" ? readWorktreePort(process.cwd()) : undefined;
  const worktreeServer = port === undefined ? undefined : {
    host: "0.0.0.0", port, strictPort: true, allowedHosts: ["valiant"],
  };
  return { plugins: [react(), tailwindcss()], server: worktreeServer, preview: worktreeServer };
});
