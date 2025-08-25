import * as path from "@std/path";
import * as playwright from "playwright";

const clientScriptPath = path.join(import.meta.dirname!, "scrape.client.ts");
const clientScript = Deno.readTextFileSync(clientScriptPath);

console.log(clientScript);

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
await page.evaluate(clientScript);
