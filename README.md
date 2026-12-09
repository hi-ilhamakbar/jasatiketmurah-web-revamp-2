# jasatiketmurah.com

The jasatiketmurah.com website: Vite + React + TypeScript + Tailwind, pre-rendered to
static HTML. Output goes to `dist/`, which `.cpanel.yml` copies to `public_html`.

## Commands

```bash
pnpm install
pnpm dev         # development server (http://localhost:5173)
pnpm typecheck
pnpm build       # dist/: one index.html per route, plus public/
pnpm preview     # serves dist/ with PHP (php -S) at http://127.0.0.1:8080
```

`dist/` is committed: the cPanel deploy only copies it and does not build anything.
Run `pnpm build` and commit `dist/` together with the source changes.

## Layout

- `src/routes.ts`: every URL (identical to the old site), with title, meta description and noindex.
- `src/pages/`: one component per page. `src/components/visa/` holds the visa pages, generated from `visaConfigs.ts`.
- `src/i18n/translations.js`: the language catalogue, copied verbatim from the old site.
- `src/styles/legacy.css`: the old site's CSS, unchanged; `src/styles/app.css` holds Tailwind and adjustments for the new components.
- `scripts/build.mjs`: client build, SSR build, then pre-renders each route to `dist/<route>/index.html`.
- `public/`: copied to `dist/` as is: `.htaccess`, `robots.txt`, `sitemap.xml`, `assets/`, `api/*.php`, `email-templates/`, `visa/admin/`.

UI components:
- uiarc: `src/components/arc/`, the button.
- beUI: `src/components/motion/tabs.tsx`, the search tabs.
- bencho.dev: `src/components/bencho/`, the passenger counter.
- Registries are in `components.json`; the beUI skill is in `.agents/skills/beui`.

## Backend and secrets

The PHP code in `public/api/` reads its configuration from the server environment, never from the repository:

| Variable | Used by |
| --- | --- |
| `JTM_AIRPORT_LOUNGE_CONFIG` | `api/airport-lounge.php` (SMTP, see `docs/airport-lounge-email.md`) |
| `JTM_VISA_STORAGE` | `api/visa/create.php` |
| `XENDIT_SECRET_KEY` | `api/visa/create.php` |

See `.env.example`. Do not commit `.env` or any other secret file. Install PHPMailer on the server:
`cd /home/jasatike/public_html/api && composer install --no-dev --optimize-autoloader`.

## MCP (optional, for development)

`.mcp.json` registers the beUI and bencho.dev MCP servers. bencho needs a personal key:
set `BENCHO_MCP_KEY` in your shell environment, not in the repository.
