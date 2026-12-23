import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// In development this app proxies /api to 291-backend (start-backend.bat). EPC_API_URL points it to another one.
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  server: { port: 5202, strictPort: true, proxy: { "/api": loadEnv(mode, ".", "EPC_").EPC_API_URL || "http://127.0.0.1:8202" } },
}));
