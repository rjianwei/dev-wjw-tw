import fs from "node:fs";
import path from "node:path";

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const DIST = path.join(ROOT, "dist");
const data = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "contributions.json"), "utf8"));

const ALLOWED_KINDS = new Set(["merged", "tested-by", "report", "open"]);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

for (const [i, item] of data.log.entries()) {
  if (!DATE_RE.test(item.date)) {
    throw new Error(`Invalid log[${i}].date: ${JSON.stringify(item.date)} (expected YYYY-MM-DD)`);
  }
  if (!item.ref || typeof item.ref !== "string" || !item.ref.trim()) {
    throw new Error(`Invalid log[${i}].ref`);
  }
  if (!item.note || typeof item.note !== "string" || !item.note.trim()) {
    throw new Error(`Invalid log[${i}].note`);
  }
  if (typeof item.url !== "string" || !item.url.startsWith("https://")) {
    throw new Error(`Invalid log[${i}].url: ${JSON.stringify(item.url)} (expected https:// URL)`);
  }
  if (!ALLOWED_KINDS.has(item.kind)) {
    throw new Error(`Invalid log[${i}].kind: ${JSON.stringify(item.kind)}`);
  }
}

const sortedLog = [...data.log].sort((a, b) => b.date.localeCompare(a.date));

const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const logHtml = sortedLog
  .map(
    (item) => `
      <li>
        <span class="date">${esc(item.date)}</span>
        <div>
          <div class="entry-head">
            <a class="ref" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${esc(item.ref)}</a>
            <span class="kind kind--${esc(item.kind)}">${esc(item.kind)}</span>
          </div>
          <div class="note">${esc(item.note)}</div>
        </div>
      </li>`
  )
  .join("");

const machinesHtml = data.machines
  .map(
    (m) => `
      <li>
        <strong>${esc(m.name)}</strong>
        <span class="detail">${esc(m.detail)}</span>
      </li>`
  )
  .join("");

const p = data.profile;
const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="color-scheme" content="light dark" />
  <title>${esc(p.name)} — ${esc(p.domain)}</title>
  <meta name="description" content="${esc(p.bio)}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${esc(p.name)} — ${esc(p.domain)}" />
  <meta property="og:description" content="${esc(p.bio)}" />
  <meta property="og:url" content="${esc(p.url)}/" />
  <meta name="twitter:card" content="summary" />
  <link rel="canonical" href="${esc(p.url)}/" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="stylesheet" href="/styles.css" />
</head>
<body>
  <main class="wrap">
    <header>
      <h1>${esc(p.name)}</h1>
      <nav class="links" aria-label="Links">
        <a href="${esc(p.github)}" target="_blank" rel="noopener noreferrer">github/${esc(p.handle)}</a>
        <a href="mailto:${esc(p.email)}">email</a>
      </nav>
    </header>

    <p class="bio">${esc(p.bio)}</p>

    <section aria-labelledby="upstream">
      <h2 id="upstream">Upstream</h2>
      <ul class="log">${logHtml}
      </ul>
    </section>

    <section aria-labelledby="hardware">
      <h2 id="hardware">Hardware</h2>
      <ul class="machines">${machinesHtml}
      </ul>
    </section>

    <footer>
      <span>${esc(p.domain)}</span>
      <span>updated ${esc(p.updated)}</span>
    </footer>
  </main>
</body>
</html>
`;

const notFoundHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="color-scheme" content="light dark" />
  <title>404 — ${esc(p.domain)}</title>
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="stylesheet" href="/styles.css" />
</head>
<body>
  <main class="wrap">
    <header>
      <h1>404</h1>
    </header>
    <p class="bio">Page not found. <a href="/">Return home</a>.</p>
    <footer>
      <span>${esc(p.domain)}</span>
      <span>updated ${esc(p.updated)}</span>
    </footer>
  </main>
</body>
</html>
`;

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
fs.writeFileSync(path.join(DIST, "index.html"), html, "utf8");
fs.writeFileSync(path.join(DIST, "404.html"), notFoundHtml, "utf8");
fs.copyFileSync(path.join(ROOT, "src", "styles.css"), path.join(DIST, "styles.css"));
fs.copyFileSync(path.join(ROOT, "src", "favicon.svg"), path.join(DIST, "favicon.svg"));
fs.writeFileSync(
  path.join(DIST, "robots.txt"),
  `User-agent: *\nAllow: /\nSitemap: ${p.url}/sitemap.xml\n`,
  "utf8"
);
fs.writeFileSync(
  path.join(DIST, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${p.url}/</loc><lastmod>${p.updated}</lastmod></url>\n</urlset>\n`,
  "utf8"
);
fs.writeFileSync(
  path.join(DIST, "_headers"),
  `/*\n  Content-Security-Policy: default-src 'none'; style-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n`,
  "utf8"
);

console.log(`Built ${DIST} (${html.length} bytes index.html)`);
