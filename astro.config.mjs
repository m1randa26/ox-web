// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

// Sitio 100 % estático (salida en dist/) para Cloudflare Pages.
// El endpoint del formulario vive en functions/api/contacto.ts (Pages Function).
export default defineConfig({
  site: "https://www.oxresidencial.com",
  output: "static",
  vite: {
    plugins: [tailwindcss()],
  },
});
