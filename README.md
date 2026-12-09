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
| `SERPAPI_KEY` | `api/flights.php` (or the file `serpapi-key.txt` below) |

See `.env.example`. Do not commit `.env` or any other secret file.

PHPMailer is committed in `public/api/vendor/` (blocked from the web by its `.htaccess`), so the server needs no Composer.
To update it locally: `cd public/api && composer update --no-dev --optimize-autoloader`, then rebuild.

Files kept outside `public_html`, in `/home/jasatike/secure/` (create them by hand, permissions 600/700):

| Path | Purpose |
| --- | --- |
| `airport-lounge-mail.php` | SMTP settings for the airport lounge form |
| `visa-storage/` | Uploaded visa documents (created automatically) |
| `visa-admin-token.txt` | Token for `/visa/admin/` (or set `JTM_VISA_ADMIN_TOKEN`) |
| `serpapi-key.txt` | SerpAPI key for the live flight search (or set `SERPAPI_KEY`) |
| `flight-cache/` | 10-minute cache of flight searches (created automatically) |

Flight search: the browser calls `/api/flights.php`, which asks SerpAPI (Google Flights engine) with the key kept on the server.
Round trips are two steps: choose the departing flight, then the return flight; the price shown is the round-trip total.
The airport list is `public/data/airports.json`, built from OurAirports (public domain) by `scripts/build-airports.mjs`.

Translations: `node scripts/check-i18n.mjs` lists keys missing in Indonesian or English.

Visa applications have no online payment: the site stores the case and the team sends payment instructions.

## MCP (optional, for development)

`.mcp.json` registers the beUI and bencho.dev MCP servers. bencho needs a personal key:
set `BENCHO_MCP_KEY` in your shell environment, not in the repository.
