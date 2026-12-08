# dev.wjw.tw

Developer portfolio and upstream hardware validation ledger for WJW (`@rjianwei`).

## Local Build

Zero external dependencies; requires Node.js 18+:

```bash
node build.mjs
```

Generated static output is written to `dist/`.

## Cloudflare Pages Settings

- **Framework preset**: None
- **Build command**: `node build.mjs`
- **Build output directory**: `dist`
- **Custom domain**: `dev.wjw.tw`

## Updating Content

Edit `data/contributions.json`, run `node build.mjs`, and push to `main`.
