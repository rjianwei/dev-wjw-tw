import fs from "node:fs";
import path from "node:path";

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const DIST = path.join(ROOT, "dist");
const data = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "contributions.json"), "utf8"));

const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const logHtml = data.log
  .map(
    (item) => `
      <li>
        <span class="date">${esc(item.date)}</span>
        <div>
          <div class="entry-head">
            <a class="ref" href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${esc(item.ref)}</a>
            <span class="kind">${esc(item.kind)}</span>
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
  <title>${esc(p.name)} — ${esc(p.domain)}</title>
  <meta name="description" content="${esc(p.bio)}" />
  <link rel="canonical" href="${esc(p.url)}/" />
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

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
fs.writeFileSync(path.join(DIST, "index.html"), html, "utf8");
fs.copyFileSync(path.join(ROOT, "src", "styles.css"), path.join(DIST, "styles.css"));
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
  `/*\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: interest-cohort=()\n`,
  "utf8"
);

console.log(`Built ${DIST} (${html.length} bytes index.html)`);
