import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 5000,
    allowedHosts: [
      "68d116fd-56cf-4fce-a488-c222bcd4adc2-00-d7wl3mos5jfj.janeway.replit.dev",
      "all",
      "68d116fd-56cf-4fce-a488-c222bcd4adc2-00-d7wl3mos5jfj.janeway.repl.co",
    ],
    proxy: {
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: "dist",
  },
});
