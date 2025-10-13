import * as path from "@std/path";
import * as playwright from "playwright";
import { build } from "esbuild";

const clientScriptPath = path.join(import.meta.dirname!, "scrape.client.ts");

// First, create a temporary file with the resolved bippy content
const bippyPath = "/home/erick/.cache/deno/npm/registry.npmjs.org/bippy/0.3.18";

const result = await build({
  entryPoints: [clientScriptPath],
  bundle: true,
  format: "iife",
  write: false,
  platform: "browser",
  target: "es2020",
  nodePaths: [bippyPath],
  resolveExtensions: ['.js', '.ts', '.json']
});

const bundledScript = new TextDecoder().decode(result.outputFiles[0].contents);

new Deno.Command("chromium", {
  args: ["--remote-debugging-port=9222"],
}).spawn();

await new Promise((resolve) => setTimeout(resolve, 5000));

const browser = await playwright.chromium.connectOverCDP(
  "http://localhost:9222"
);
const context = browser.contexts().at(0)!;
const page = context.pages().at(0)!;

await page.goto("https://socialblade.com/instagram/user/dulcetpatisserie");

const fiberData = await page.evaluate(bundledScript + `
  return new Promise((resolve) => {
    if (window.getFiberData) {
      window.getFiberData().then(resolve);
    } else {
      setTimeout(() => resolve(null), 5000);
    }
  });
`);

console.log("Fiber data:", fiberData);
