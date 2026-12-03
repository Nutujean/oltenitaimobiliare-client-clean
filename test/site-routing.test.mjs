import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import test from "node:test";

test("only known application routes use the SPA shell and unknown paths reach Netlify's 404", async () => {
  const routes = await readFile("src/App.jsx", "utf8");
  const redirects = await readFile("dist/_redirects", "utf8");

  assert.doesNotMatch(redirects, /^\/\*\s+\S+\s+200/m);
  const rules = new Set(redirects.split("\n").filter((line) => !line.startsWith("#")).map((line) => line.split(/\s+/)[0]));
  const generatedPatterns = new Set(["/observator-imobiliar/:slug", "/imobiliare/:categorie/:localitate"]);
  for (const [, path] of routes.matchAll(/<Route\s+path="([^"]+)"/g)) {
    if (path === "*" || path === "/categorie/:slug" || rules.has(path) || generatedPatterns.has(path)) continue;
    await access(path === "/" ? "dist/index.html" : `dist${path}.html`);
  }
  assert.match(await readFile("dist/404.html", "utf8"), /name="robots" content="noindex, follow"/);
  const shell = await readFile("dist/app-shell.html", "utf8");
  assert.match(shell, /name="robots" content="noindex, follow"/);
  assert.doesNotMatch(shell, /rel="canonical"/);
  const jobs = await readFile("dist/angajari.html", "utf8");
  assert.match(jobs, /rel="canonical" href="https:\/\/oltenitaimobiliare\.ro\/angajari"/);
  assert.match(await readFile("dist/sitemap-pages.xml", "utf8"), /<loc>https:\/\/oltenitaimobiliare\.ro\/angajari<\/loc>/);
});
