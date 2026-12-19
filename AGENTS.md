# Working on this repository

## Development

Use Bun from the repository root. Install dependencies with `bun install --frozen-lockfile`. Keep TypeScript on 6.x until Astro’s stable type checker supports TypeScript 7. Do not upgrade it automatically.

Run Astro in background mode with `bun run dev --background` (the local equivalent of `astro dev --background`). Check for an existing server with `bun run dev status` before starting another. Use `bun run dev logs` and `bun run dev stop` to manage it.

## Project conventions

- Keep the build static. Use `src/pages/` for routes and `src/layouts/` for shared page structure. The canonical site URL lives in `astro.config.mjs`.
- Edit profile, navigation, experience and education in `src/data/`. Check both desktop and mobile navigation when changing shared links.
- Keep project and article metadata consistent with `src/content.config.ts`. Reuse `src/lib/content.ts` for publishing, ordering and related content. Keep drafts out of public pages and feeds. Follow [WRITING.md](WRITING.md) for articles.
- Use the theme tokens in `src/styles/global.css`. Check both themes and leave room for the fixed player and mobile navigation.
- Astro’s client router swaps page content. Initialize page controls on `astro:page-load` and avoid duplicate listeners. Preserve the radio player across navigation and keep playback opt-in. Radio logic lives in `src/lib/radio/`.

## Verification

Every implementation milestone must pass `bun run check` and `bun run build`. Run `bun test` for the unit tests in `tests/unit/`.

For UI changes, exercise the affected flow in a browser on desktop and mobile. Check keyboard interaction and navigation between pages. For content changes, inspect generated routes and the RSS feed as applicable. An empty blog collection is expected until the first article is added.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
