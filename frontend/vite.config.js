import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const certificatePath = path.resolve(process.cwd(), env.EASYGOV_HTTPS_PFX || "certs/easygov-local.pfx");
  const httpsEnabled = env.EASYGOV_HTTPS === "true";

  if (httpsEnabled && !existsSync(certificatePath)) {
    throw new Error(`HTTPS certificate not found: ${certificatePath}`);
  }

  const https = httpsEnabled
    ? {
        pfx: readFileSync(certificatePath),
        passphrase: env.EASYGOV_HTTPS_PASSPHRASE
      }
    : undefined;

  return {
    base: mode === "production" ? "/easygov/" : "/",
    plugins: [react()],
    server: { host: "0.0.0.0", port: 5173, https },
    preview: { host: "0.0.0.0", port: 5173, https }
  };
});
