import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const apiPort = process.env.PORT ?? "3001";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    allowedHosts: [".ts.net"],
    proxy: { "/api": `http://127.0.0.1:${apiPort}` },
  },
});
