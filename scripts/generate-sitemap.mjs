// Генерирует public/sitemap.xml перед `npm run dev` и `npm run build`.
// Адрес сайта берётся из NEXT_PUBLIC_SITE_URL (или из .env.local), иначе — домен по умолчанию.
// Так sitemap.xml одинаково хорошо работает и в dev-режиме, и в статической сборке (out/).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_URL = "https://swoya-istoriya.ru";

function readEnvFile(file) {
  try {
    const text = fs.readFileSync(path.join(ROOT, file), "utf8");
    const env = {};
    for (const line of text.split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
      if (!match) continue;
      let value = match[2].trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      env[match[1]] = value;
    }
    return env;
  } catch {
    return {};
  }
}

const fileEnv = { ...readEnvFile(".env"), ...readEnvFile(".env.local") };
const siteUrl = String(process.env.NEXT_PUBLIC_SITE_URL || fileEnv.NEXT_PUBLIC_SITE_URL || DEFAULT_URL)
  .trim()
  .replace(/\/+$/, "");

const pages = [
  { path: "/", priority: "1.0", changefreq: "weekly" },
  { path: "/uslugi/", priority: "0.9", changefreq: "monthly" },
  { path: "/portfolio/", priority: "0.9", changefreq: "weekly" },
  { path: "/kalkulyator/", priority: "0.8", changefreq: "monthly" },
  { path: "/o-nas/", priority: "0.6", changefreq: "monthly" },
  { path: "/faq/", priority: "0.6", changefreq: "monthly" },
  { path: "/otzyvy/", priority: "0.5", changefreq: "monthly" },
  { path: "/kontakty/", priority: "0.7", changefreq: "monthly" },
];

const today = new Date().toISOString().slice(0, 10);

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...pages.map(
    (page) =>
      `  <url>\n    <loc>${siteUrl}${page.path}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${page.changefreq}</changefreq>\n    <priority>${page.priority}</priority>\n  </url>`,
  ),
  "</urlset>",
  "",
].join("\n");

const outFile = path.join(ROOT, "public", "sitemap.xml");
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, xml, "utf8");
console.log(`sitemap.xml: ${siteUrl} (${pages.length} pages) -> public/sitemap.xml`);
