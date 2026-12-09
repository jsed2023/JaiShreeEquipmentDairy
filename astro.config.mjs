import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import fs from "node:fs";
import sitemap from '@astrojs/sitemap';
import llms from "astro-llms-md";
const packageData = JSON.parse(
  fs.readFileSync(new URL("./package.json", import.meta.url), "utf8"),
);

export default defineConfig({
  site: "https://jaishreeequipmentdairy.co.in",

  trailingSlash: "never",

  build: {
    format: "file",
  },

  integrations: [react(), sitemap({
    changefreq:'weekly',
    priority:'0.9',
    serialize(item) {item.lastmod = new Date().tolSOString(); return item;},
  }), llms(),],

  vite: {
    plugins: [tailwindcss()],
    build: {
      chunkSizeWarningLimit: 1000,
    },
    define: {
      __BUILD_VERSION__: JSON.stringify(packageData.version),
    },
  },

  image: {
    domains: ["res.cloudinary.com"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/dddhtbuzs/**",
      },
    ],
  },
});
