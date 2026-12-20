# Updating website content

This Astro website is static. Update the source files, preview your changes, and rebuild and deploy the site to publish them.

## Where to make changes

| Content | Location |
| --- | --- |
| Profile, navigation, experience, and education | `src/data/` |
| Article and project metadata requirements | `src/content.config.ts` |
| Article writing and publishing instructions | [WRITING.md](WRITING.md) |
| Pages and routes | `src/pages/` |
| Shared page structure | `src/layouts/` |
| Theme tokens and shared styles | `src/styles/global.css` |
| Canonical website URL | `astro.config.mjs` |

For routine updates such as changing your bio or adding work experience, start in `src/data/`. Edit existing entries while preserving their field names and structure.

For articles and projects, check `src/content.config.ts` for the required fields and accepted values. Use an existing entry as a template when available. Follow `WRITING.md` for article locations, format, and publishing rules. An empty blog collection is expected until the first article is added.

Keep drafts out of public pages and feeds. Publishing, ordering, and related-content behavior are shared through `src/lib/content.ts`.

## Preview changes locally

Run commands from the repository root using Bun.

1. Install dependencies when first setting up the repository or after dependencies change:

   ```powershell
   bun install --frozen-lockfile
   ```

2. Check for an existing development server:

   ```powershell
   bun run dev status
   ```

3. If no server is running, start one in background mode:

   ```powershell
   bun run dev --background
   ```

4. Open the local address reported by the server and review your edits. To inspect server output:

   ```powershell
   bun run dev logs
   ```

5. Stop the server when you no longer need it:

   ```powershell
   bun run dev stop
   ```

## Check before publishing

Run:

```powershell
bun run check
bun run build
bun test
```

For visible changes, review desktop and mobile layouts, both themes, keyboard interaction, and navigation between pages. Leave room for the fixed player and mobile navigation. If you change shared links, check both desktop and mobile navigation.

For content changes, inspect the generated routes and RSS feed as applicable. Confirm drafts are not published.

## Publish

Commit and push your changes through the repository's existing deployment workflow. The live site needs a new build and deployment before source-content updates appear publicly. The deployment trigger and hosting provider are not documented in this guide; confirm those in the repository's deployment configuration.

## When changing the site itself

- Keep the build static.
- Use `src/pages/` for routes and `src/layouts/` for shared page structure.
- Reuse the theme tokens in `src/styles/global.css`.
- Initialize page controls on `astro:page-load` and avoid duplicate listeners because Astro's client router swaps page content.
- Preserve the radio player across navigation and keep playback opt-in. Radio logic lives in `src/lib/radio/`.
- Keep TypeScript on 6.x until Astro's stable type checker supports TypeScript 7; do not upgrade it automatically.

This guide records the repository's working instructions. Consult the existing content schema and `WRITING.md` for exact content fields and article conventions.
