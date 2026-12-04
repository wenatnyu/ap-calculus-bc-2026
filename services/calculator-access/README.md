# Classroom calculator access

The GitHub Pages calculator sends the entered class password in a plain-text HTTPS POST to `/rom`. The Worker verifies the secret and returns the 4 MiB firmware to that page with `Cache-Control: private, no-store`. The firmware is a private Worker data module. Its source file belongs in the Git-ignored `private/ti84ce.bin` directory entry next to `worker.mjs`. There is no public static asset binding.

To redeploy, run these commands from this directory with the approved firmware in place and Wrangler authenticated to the course's Cloudflare account.

```sh
../visitor-stats/node_modules/.bin/wrangler deploy
```

The `CLASS_PASSWORD` secret is stored on Cloudflare and persists across deployments. To set or rotate it, use the interactive prompt.

```sh
../visitor-stats/node_modules/.bin/wrangler secret put CLASS_PASSWORD
```
