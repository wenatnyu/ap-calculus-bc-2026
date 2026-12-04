# Classroom calculator access

The GitHub Pages calculator sends the entered class password in a plain-text HTTPS POST to `/rom`. The Worker verifies the secret and returns the 4 MiB firmware with caching disabled. Browsers receive a precompressed gzip image which they decode automatically. Clients requesting identity encoding receive a decompressed stream. The firmware is a private Worker data module stored in the Git-ignored `private/` directory next to `worker.mjs`.

To redeploy, run these commands from this directory with the approved firmware in place and Wrangler authenticated to the course's Cloudflare account.

```sh
gzip -n -9 -c private/ti84ce.bin > private/ti84ce.bin.gz
../visitor-stats/node_modules/.bin/wrangler deploy
```

The `CLASS_PASSWORD` secret is stored on Cloudflare and persists across deployments. To set or rotate it, use the interactive prompt.

```sh
../visitor-stats/node_modules/.bin/wrangler secret put CLASS_PASSWORD
```
