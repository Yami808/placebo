import { defineConfig } from "vite";
import { NOM_DU_JEU } from "./shared/config.ts";

export default defineConfig({
  root: "client",
  build: { outDir: "../dist", emptyOutDir: true },
  // Preact remplace React (même API, bien plus léger).
  resolve: {
    alias: {
      "react/jsx-runtime": "preact/jsx-runtime",
      "react-dom/client": "preact/compat/client",
      react: "preact/compat",
    },
  },
  plugins: [{ name: "nom-du-jeu", transformIndexHtml: (html) => html.replaceAll("%NOM%", NOM_DU_JEU) }],
});
