import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: "/admin-app/",
  resolve: {
    alias: {
      "next/link": path.resolve(__dirname, "admin-spa/shims/next-link.tsx"),
      "@": path.resolve(__dirname, "."),
    },
  },
  define: {
    "process.env.NEXT_PUBLIC_API_URL": JSON.stringify(""),
  },
  build: {
    outDir: "backend/public/admin-app",
    emptyOutDir: true,
    cssCodeSplit: false,
    rollupOptions: {
      input: path.resolve(__dirname, "admin-spa/main.tsx"),
      output: {
        entryFileNames: "admin.js",
        chunkFileNames: "chunks/[name]-[hash].js",
        assetFileNames: (assetInfo) => {
          const names = assetInfo.names ?? (assetInfo.name ? [assetInfo.name] : []);
          if (names.some((n) => n.endsWith(".css"))) {
            return "admin.css";
          }
          return "assets/[name][extname]";
        },
      },
    },
  },
});
