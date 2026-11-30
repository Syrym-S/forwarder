/* global process */
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { mobileObfuscationPlugin } from "./tooling/mobile-obfuscation-plugin.js";

const productionConsole = `({${[
  "assert", "clear", "count", "countReset", "debug", "dir", "dirxml", "error",
  "group", "groupCollapsed", "groupEnd", "info", "log", "profile", "profileEnd",
  "table", "time", "timeEnd", "timeLog", "timeStamp", "trace", "warn",
].map((method) => `${method}(){}`).join(",")}})`;

// The website is built as an embedded library; Capacitor needs a complete SPA.
export default defineConfig(({ mode }) => {
  const env = {
    ...loadEnv(mode, process.cwd(), "VITE_"),
    ...process.env,
  };
  const isStaging = mode === "dev";
  const isProduction = mode === "prod";
  // Reuse the website's existing API addresses when no mobile override is set.
  // Read only API variables; FTP credentials must never enter the client build.
  const websiteApiUrls = loadEnv("ftp", process.cwd(), "VITE_API_URL_");
  const apiUrlKey = isStaging ? "VITE_API_URL_DEV" : "VITE_API_URL_PROD";
  const apiUrl = env.VITE_API_URL ||
    env[apiUrlKey] || websiteApiUrls[apiUrlKey];
  const parsedApiUrl = apiUrl && URL.canParse(apiUrl) ? new URL(apiUrl) : null;

  if (parsedApiUrl?.protocol !== "https:" || !/\/wp-json\/?$/.test(parsedApiUrl.pathname)) {
    throw new Error(
      `Mobile build requires an HTTPS API URL ending in /wp-json. Set VITE_API_URL or ${apiUrlKey} in .env.local, .env.${mode}.local, or the shell environment, or set ${apiUrlKey} in .env.ftp.`,
    );
  }

  const appData = {
    mode: isStaging ? "staging" : "production",
    features: {},
    nonce: "",
  };
  const startPath = isStaging ? "/staging/forwarder/" : "/forwarder/";

  return {
    base: "/",
    plugins: [
      react(),
      mobileObfuscationPlugin(),
      {
        name: "remove-production-native-console-handler",
        transform(code, id) {
          if (!isProduction || !id.replaceAll("\\", "/").endsWith("/@capacitor/core/dist/index.js")) {
            return null;
          }
          return {
            code: code.replace(
              "const handleError = (err) => win.console.error(err);",
              "const handleError = () => {};",
            ),
            map: null,
          };
        },
      },
      {
        name: "mobile-app-bootstrap",
        transformIndexHtml: {
          order: "pre",
          handler() {
            return [{
              tag: "script",
              injectTo: "head-prepend",
              children: `window.APP_DATA = ${JSON.stringify(appData)};
if (window.location.pathname === "/" || window.location.pathname === "/index.html") {
  window.history.replaceState(null, "", ${JSON.stringify(startPath)} + window.location.search + window.location.hash);
}`,
            }];
          },
        },
      },
    ],
    define: {
      "import.meta.env.VITE_API_URL": JSON.stringify(apiUrl),
    },
    css: isProduction ? {
      postcss: {
        plugins: [{
          postcssPlugin: "remove-production-css-comments",
          Comment(comment) {
            comment.remove();
          },
        }],
      },
    } : undefined,
    build: {
      outDir: "dist-mobile",
      emptyOutDir: true,
      // Match the deployment target of the iOS project.
      target: ["chrome111", "edge111", "firefox114", "safari15", "ios15"],
      sourcemap: false,
      minify: isProduction ? "terser" : "oxc",
      terserOptions: isProduction ? {
        compress: {
          drop_console: true,
          drop_debugger: true,
          global_defs: Object.fromEntries(
            ["console", "window.console", "globalThis.console", "self.console"]
              .map((name) => [`@${name}`, productionConsole]),
          ),
        },
        format: {
          comments: false,
        },
      } : undefined,
      // Retain existing imports of project images and document templates.
      assetsInlineLimit: 0,
    },
  };
});
