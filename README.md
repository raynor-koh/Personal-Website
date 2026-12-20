# Raynor Koh’s personal website

[www.raynorkoh.dev](https://www.raynorkoh.dev) is a static portfolio and technical blog built with Astro 7, MDX, TypeScript 6 and Tailwind CSS 4.

The home page highlights selected projects, recent writing, work experience and education. Visitors can browse the full project list at `/projects/`, filter articles by topic at `/blog/` and subscribe at `/rss.xml`.

## Run locally

Install Bun and Node.js 22.23.4 or newer. From the repository root, run

```sh
bun install --frozen-lockfile
bun run dev --background
```

Open [localhost:4321](http://localhost:4321). Use `bun run dev status` to check the server, `bun run dev logs` to inspect its output and `bun run dev stop` to stop it.

## Update the site

| Change                  | Where to edit                                                                                 |
| ----------------------- | --------------------------------------------------------------------------------------------- |
| Bio and social links    | [Profile](src/data/profile.ts) and [home introduction](src/components/home/HeroSection.astro) |
| Work and education      | [Experience](src/data/experience.ts) and [education](src/data/education.ts)                   |
| Navigation              | [Navigation entries](src/data/navigation.ts)                                                  |
| Projects                | [Project MDX files](src/content/projects/)                                                    |
| Articles and topics     | [Writing guide](WRITING.md)                                                                   |
| Theme and shared styles | [Global CSS](src/styles/global.css)                                                           |

To add a project, copy an existing MDX file under a new filename and update its metadata and body. The filename determines the project URL. Set `draft: true` while editing. The home page shows up to three published projects marked `featured: true`, with lower `order` values first. See the [collection schemas](src/content.config.ts) for the available fields.

## World Radio

Select **Try radio** to start listening. The browser fetches stations from Radio Browser and plays streams directly, so no API key or backend is required. Live playback needs an internet connection and depends on station availability. The player stays active during site navigation and lets listeners revisit recent stations.

## Verify and deploy

```sh
bun run check
bun test
bun run build
bun run preview
```

The build writes the static site to `dist/`. Deploy that directory to Cloudflare Pages. See the [domain setup guide](cloudflare/README.md) for redirects and canonical domain checks.

GitHub Actions runs unit tests, Astro checks and a build for pull requests targeting `dev` or `main` and pushes to either branch. For releases, merge `dev` into `main`; configure the connected Cloudflare Pages project to use `main` as its production branch and `dev` for preview deployments. Cloudflare Pages handles deployment separately from GitHub Actions.

To prepare a release, open **Actions → Open release PR → Run workflow** and select `dev`. The workflow creates a `dev` → `main` pull request, links to an existing one, or reports that there are no commits to release. Enable **Settings → Actions → General → Workflow permissions → Allow GitHub Actions to create and approve pull requests** for this automation. Organization policy may control this setting. Approve pending CI runs on the automated PR if GitHub requests it, then review and merge using a merge commit. Keep `dev` after merging. Cloudflare Pages deploys the resulting `main` commit.

Enter an unused version such as `1.0.0` in the workflow's version input. The PR title carries it as `Release: v1.0.0`; preserve this title when merging. After CI passes on the merged `main` commit, the publish job creates its tag and GitHub Release with generated notes. Re-running the same successful publication skips the existing release. Cloudflare deployment runs independently, so a GitHub Release does not confirm deployment success.
