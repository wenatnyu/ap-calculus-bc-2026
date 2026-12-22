# Classroom calculator access

The calculator on GitHub Pages and the Cloudflare Pages course mirror sends the entered class password in a plain-text HTTPS POST to `/rom`. The Worker accepts only the exact production origins listed in `wrangler.jsonc` for both preflight and POST requests. Preview domains are excluded. When the course moves to another host, update the origin settings and redeploy this Worker separately from the static site.

The Worker verifies the secret and returns the 4 MiB firmware with caching disabled. Browsers receive a precompressed gzip image which they decode automatically. Clients requesting identity encoding receive a decompressed stream. The firmware is a private Worker data module stored in the Git-ignored `private/` directory next to `worker.mjs`.

To redeploy, run these commands from this directory with the approved firmware in place and Wrangler authenticated to the course's Cloudflare account.

```sh
gzip -n -9 -c private/ti84ce.bin > private/ti84ce.bin.gz
../visitor-stats/node_modules/.bin/wrangler deploy
```

The `CLASS_PASSWORD` secret is stored on Cloudflare and persists across deployments. To set or rotate it, use the interactive prompt.

```sh
../visitor-stats/node_modules/.bin/wrangler secret put CLASS_PASSWORD
```
