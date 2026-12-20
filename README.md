# dev.wjw.tw

Developer portfolio and upstream hardware validation ledger for WJW (`@rjianwei`).

## Local Build

Zero external dependencies; requires Node.js 18+:

```bash
node build.mjs
```

Generated static output is written to `dist/`.

## Cloudflare Workers Deployment

Configured via `wrangler.jsonc` and auto-deployed from `main` using Cloudflare Workers Builds:

- **Build command**: `node build.mjs`
- **Assets directory**: `./dist` (`not_found_handling: "404-page"`)
- **Custom domain**: `dev.wjw.tw` (`workers_dev: false`, `preview_urls: false`)

## Updating Content

Edit `data/contributions.json`, run `node build.mjs`, and push to `main`.
