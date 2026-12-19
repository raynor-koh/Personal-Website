# Canonical domain

Build with `bun run build` and deploy `dist/` so the Pagefind index and Pages rules are included.

Cloudflare Pages serves the path redirects in `public/_redirects`. The apex redirect needs a Cloudflare Bulk Redirect rule on the account serving the domain.

1. Verify that `www.raynorkoh.dev` serves the production site over HTTPS and that the apex hostname is proxied through Cloudflare with a valid certificate.
2. Import `apex-redirect.csv` as a Bulk Redirect List and enable a Bulk Redirect Rule pointing to the list. The rule matches the exact apex hostname and preserves path and query parameters.
3. Verify that `https://raynorkoh.dev/projects/?category=Web` returns a 301 to `https://www.raynorkoh.dev/projects/?category=Web` and that the destination returns 200 without a redirect loop.

See the [Cloudflare Pages redirect limits](https://developers.cloudflare.com/pages/configuration/redirects/) and [Bulk Redirect CSV format](https://developers.cloudflare.com/rules/url-forwarding/bulk-redirects/reference/csv-file-format/).
