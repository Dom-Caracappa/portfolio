// Builds public/maintenance.html from page.template.html, with the two
// fonts embedded so the page needs nothing else from the site.
// Run: node maintenance/build.mjs   (see maintenance/README.md)
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const font = (path) => "data:font/woff2;base64," + readFileSync(root + path).toString("base64");
const html = readFileSync(root + "maintenance/page.template.html", "utf8")
  .replace("{{ARCHIVO}}", font("public/fonts/archivo/archivo-variable-latin.woff2"))
  .replace("{{LITERATA}}", font("public/fonts/literata/literata-roman-variable-latin.woff2"));
if (html.includes("{{")) throw new Error("A placeholder in the template wasn't filled");
writeFileSync(root + "public/maintenance.html", html);
console.log(`public/maintenance.html: ${Math.round(html.length / 1024)} KB`);
