import JavaScriptObfuscator from "javascript-obfuscator";

// Run after Vite's Terser pass so console removal happens before strings change.
// renderChunk also lets the bundler hash the final code and update chunk links.
export function mobileObfuscationPlugin() {
  return {
    name: "mobile-production-obfuscation",
    apply: (_config, { command, mode }) => command === "build" && mode === "prod",
    enforce: "post",
    renderChunk: {
      order: "post",
      handler(code) {
        return {
          code: JavaScriptObfuscator.obfuscate(code, {
            target: "browser-no-eval",
            compact: true,
            seed: 360,
            sourceMap: false,
            // Preserve the public APIs used by React, Capacitor and the backend.
            renameGlobals: false,
            renameProperties: false,
            ignoreImports: true,
            stringArray: true,
            stringArrayEncoding: ["base64"],
            stringArrayThreshold: 0.75,
            // Bundler placeholders and relative asset/chunk URLs must stay literal.
            reservedStrings: ["^\\.?\\.?/", "__VITE_", "!~\\{"],
            // Avoid expensive runtime transforms and anti-debugging on phones.
            controlFlowFlattening: false,
            deadCodeInjection: false,
            debugProtection: false,
            selfDefending: false,
            disableConsoleOutput: false,
          }).getObfuscatedCode(),
          map: null,
        };
      },
    },
  };
}
