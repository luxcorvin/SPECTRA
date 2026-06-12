// app.config.ts
import { defineConfig } from "@tanstack/react-start/config";
var app_config_default = defineConfig({
  server: {
    preset: "node-server",
    experimental: { asyncContext: true }
  },
  react: { strictMode: true },
  routers: {
    client: {
      entry: "./app/client.tsx"
    }
  }
});
export {
  app_config_default as default
};
