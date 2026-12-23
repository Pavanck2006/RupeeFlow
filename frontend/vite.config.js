import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  if (command === "build" && mode === "production") {
    let apiUrl;
    try {
      apiUrl = new URL(env.VITE_API_BASE_URL?.trim());
    } catch {
      throw new Error("VITE_API_BASE_URL must be set to the deployed HTTPS backend API URL for production builds.");
    }

    if (
      apiUrl.protocol !== "https:" ||
      ["localhost", "127.0.0.1", "::1"].includes(apiUrl.hostname) ||
      !apiUrl.pathname.replace(/\/+$/, "").endsWith("/api")
    ) {
      throw new Error("VITE_API_BASE_URL must use HTTPS and end with /api; localhost URLs are not allowed in production builds.");
    }
  }

  return {
    plugins: [react()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    server: {
      port: 5173,
      open: true,
    },
  };
});
