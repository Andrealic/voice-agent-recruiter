import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Port 5173 matches the API's default CORS_ORIGIN.
  server: { port: 5173 },
});
