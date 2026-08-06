import { cloudflare } from "@cloudflare/vite-plugin";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [
		react(),
		cloudflare({
			configPath: "./wrangler.generated.jsonc",
		}),
	],
	server: {
		port: 5555,
		strictPort: true,
	},
	preview: {
		port: 5555,
		strictPort: true,
	},
});
