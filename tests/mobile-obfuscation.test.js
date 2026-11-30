import assert from "node:assert/strict";
import { mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import test from "node:test";
import { build } from "vite";
import { mobileObfuscationPlugin } from "../tooling/mobile-obfuscation-plugin.js";

test("production obfuscation preserves module links and public APIs after console removal", async (t) => {
  const root = await mkdtemp(join(tmpdir(), "forwarder-obfuscation-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  await writeFile(join(root, "entry.js"), `
    export function getStatus(payload) {
      console.log("private-debug-marker");
      return { configured: true, message: "forwarder-obfuscation-marker", total: payload.total + 1 };
    }
    export async function loadDelivery() { return (await import("./delivery.js")).getDelivery(); }
  `);
  await writeFile(join(root, "delivery.js"), `
    export function getDelivery() { return { enabled: true, type: "forwarder-delivery-marker" }; }
  `);

  for (const mode of ["prod", "dev"]) {
    const outDir = join(root, mode);
    const result = await build({
      configFile: false,
      root,
      mode,
      logLevel: "silent",
      plugins: [mobileObfuscationPlugin()],
      build: {
        outDir,
        minify: "terser",
        terserOptions: { compress: { drop_console: true } },
        sourcemap: false,
        rollupOptions: {
          input: join(root, "entry.js"),
          preserveEntrySignatures: "strict",
          output: { entryFileNames: "entry-[hash].mjs", chunkFileNames: "[name]-[hash].mjs" },
        },
      },
    });
    const entry = result.output.find((chunk) => chunk.isEntry);
    const code = await readFile(join(outDir, entry.fileName), "utf8");
    assert.equal(code.includes("private-debug-marker"), false);
    assert.equal(code.includes("forwarder-obfuscation-marker"), mode === "dev");
    assert.equal((await readdir(outDir)).some((name) => name.endsWith(".map")), false);
    const app = await import(pathToFileURL(join(outDir, entry.fileName)).href);
    assert.deepEqual(app.getStatus({ total: 41 }), {
      configured: true, message: "forwarder-obfuscation-marker", total: 42,
    });
    assert.deepEqual(await app.loadDelivery(), { enabled: true, type: "forwarder-delivery-marker" });
  }
});
