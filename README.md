# Aditya Raj Portfolio (Blood edition)

A VS Code-style personal portfolio for **Aditya Raj**, Full-Stack Software Engineer. The site is written entirely in [Blood](https://github.com/anomalyco/blood) (v0.0.25): the markup, stylesheet, browser script, HTTP server, static-site exporter, and tests all live in `.blood` source files.

The design recreates a VS Code Dark+/Light+ workbench, including the application title bar, activity bar, editor tabs, Explorer, breadcrumbs, right-hand Outline panel, status bar, and command palette, around verified resume content.

---

## Built with Blood

[Blood](https://github.com/anomalyco/blood) is a statically typed, compiled language with explicit capabilities and effects. This project uses it for both the server and the frontend delivery layer.

Key Blood concepts used here:

- **Packages and modules:** `package.blood` declares the `portfolio` package, its entry point (`portfolio.main`), dependencies (`html`, `http`), and capability grants. Source files declare `namespace portfolio` and are compiled together.
- **Capabilities and effects:** functions declare what they need and how they can fail, for example `needs { std.sys.Fs } fails { std.sys.IoError }`. Runtime resources are provided explicitly with `provide { ... }`.
- **HTML builder:** `render.blood` uses Blood's `html` dependency (`html.Buffer`) to compose the page programmatically instead of concatenating HTML strings. Inline SVGs and the `<head>` theme bootstrap are inserted with `b.raw_trusted(...)`. The tests check `html.Buffer.error(b)` to ensure no buffer errors are latched.
- **Raw strings for frontend assets:** the stylesheet in `styles.blood` and browser script in `script.blood` are stored as Blood raw strings (`r###"..."###`), served by the HTTP app, and written into `dist/` by the exporter. They remain plain CSS and vanilla JavaScript with no frontend framework or build step.
- **Typed resume data:** `content.blood` defines structs and immutable constants for profile info, projects, experience, skills, tech stack, awards, certifications, and social links. Both the renderer and tests read from this single source of truth.
- **Pure route mapping:** `route_response(route, profile, cv, og)` maps a route id to an `http.Response` without depending on the server layer, which makes all nine routes unit-testable.

The project has no Node.js runtime dependency for the site itself. Node/Playwright are only used for optional browser smoke tests and CI.

---

## Project structure

```text
.
├── package.blood              # Blood package manifest: name, entry point, deps, capability grants
├── package.lock               # Dependency lockfile
├── main.blood                 # HTTP server entry point, route table, route_response()
├── content.blood              # Resume data, links, asset routes, and content structs
├── render.blood               # HTML markup builders, inline icons, page <head>, sections
├── styles.blood               # SITE_CSS: Dark+/Light+ theme tokens, layout, components, motion
├── script.blood               # SITE_JS: vanilla JS interactions (no framework)
├── export.blood               # Static exporter + built-in export smoke check
├── tests.blood                # Blood unit tests (content, rendered markup, routes)
├── assets/
│   ├── profile.jpg            # Portrait used in the Explorer profile header
│   ├── Aditya-2027.pdf        # Downloadable CV (served inline and copied to dist/)
│   ├── og-card.png            # 1200×630 Open Graph / social preview card
│   └── projects/
│       ├── bugrewind-light.png      # BugRewind light-mode screenshot
│       ├── bugrewind-dark.png       # BugRewind dark-mode screenshot
│       ├── devtrack-light.png       # DevTrack light-mode screenshot
│       ├── devtrack-dark.png        # DevTrack dark-mode screenshot
│       ├── testafterlife-light.png  # TestAfterlife light-mode screenshot
│       └── testafterlife-dark.png   # TestAfterlife dark-mode screenshot
├── scripts/
│   ├── make_cv.py             # Optional Python generator for a resume PDF
│   ├── make_og_card.py        # Generates the 1200×630 Open Graph card
│   └── portfolio-smoke.cjs    # Playwright browser smoke checks
├── .github/
│   └── workflows/
│       └── ci.yml             # GitHub Actions: Blood checks, export, Playwright, artifact upload
├── dist/                      # Generated static export (output of the exporter)
├── PLAN.md                    # Original design blueprint and layout specification
├── IMPROVEMENT_PLAN.md        # Feature status and items that need public URLs/credentials
└── README.md
```

Locally generated files such as `dist/`, `portfolio.exe`, `server.out`, `server.err`, `server.pid`, `phone-server.*`, and `.blood-db/` are runtime/build outputs rather than source.

### What each source file does

| File | Responsibility |
| --- | --- |
| `main.blood` | Entry point `portfolio.main`. Loads the portrait, CV, Open Graph card, and project screenshot bytes, builds the `Portfolio` HTTP layer, serves fifteen routes on `http://127.0.0.1:3000`, and adds security/cache headers to the HTML response. |
| `content.blood` | Single source of truth for all portfolio content and constants (`NAME`, `ROLE`, `EMAIL`, `CV_ROUTE`, project lists, experience, tech stack, certifications, socials, icons). Update content here rather than editing rendered HTML. |
| `render.blood` | Builds the complete document with `html.Buffer`: `<head>` metadata, Open Graph/Twitter tags, theme bootstrap, workbench chrome, every page section, project dialog, command palette, toast container, status bar, favicon, and `robots.txt`. |
| `styles.blood` | Contains `SITE_CSS`. Defines VS Code Dark+ and Light+ tokens (`:root` and `html[data-theme="light"]`), the workbench layout, responsive breakpoints, animations, reduced-motion handling, and print styles. |
| `script.blood` | Contains `SITE_JS`, a self-contained IIFE with no dependencies. Handles the IST clock, theme toggle/system preference/cross-tab sync, tabs, scroll-spy, breadcrumbs, Explorer tree, resizable panels, project/tech/experience controls, project detail dialog, command palette and shortcuts, contact validation + direct Web3Forms submission with in-page sending/success/error states, clipboard toasts, and scroll reveals. |
| `export.blood` | `portfolio.export.main` writes the rendered HTML, CSS, JS, favicon, robots file, portrait, CV, social card, and project screenshots into `dist/`. It then runs a smoke check that verifies key HTML references and non-empty assets. |
| `tests.blood` | Blood test suite covering profile/content constants, socials, rendered sections and verified copy, workbench markup, key CSS/JS hooks, static output content, and all fifteen route responses. |

### Folders

- **`assets/`:** Static media read by both the HTTP server and the exporter.
  - `profile.jpg`: Explorer/portrait image.
  - `Aditya-2027.pdf`: the real downloadable CV; served at `/Aditya-2027.pdf` and copied to `dist/Aditya-2027.pdf`.
  - `og-card.png`: VS Code-style social preview card referenced by `og:image` and `twitter:image`.
  - `projects/`: live GitHub Pages screenshots used by the featured work cards, served at `/assets/projects/*.png` and copied to `dist/assets/projects/`.
- **`scripts/`:** Asset-generation and browser-test helpers, not part of the Blood runtime.
  - `portfolio-smoke.cjs`: Playwright checks for layout, responsive widths (1280, 1024, 768, 390 px), theme commands, Explorer toggles, panel resizing, filters, project dialog, form validation, focus handling, and accessible button labels.
  - `make_og_card.py`: rebuilds `assets/og-card.png`.
  - `make_cv.py`: optional CV PDF generator; the site currently ships `assets/Aditya-2027.pdf`.
- **`.github/workflows/`:** CI configuration. `ci.yml` installs Blood 0.0.25, runs `blood test`, `blood check`, `blood lint`, exports `dist/`, installs Playwright/Chromium, serves `dist/` on port 4173, runs the browser smoke script, and uploads `dist/` as a workflow artifact.
- **`dist/`:** Generated static site ready for any static host (GitHub Pages, Netlify, Cloudflare Pages, S3, etc.). It is fully rebuilt by `blood run portfolio.export.main`; do not edit it by hand.

---

## How the app is put together

### Request flow (Blood server)

1. `main.blood` reads the profile portrait, CV, Open Graph card, and project screenshots into memory.
2. It provides the `Portfolio` `http.App` layer with those byte buffers.
3. `routes()` registers fifteen endpoints; the router maps each request to a numeric route id.
4. `route_response()` returns the matching response:
   - HTML is rendered fresh via `render_page()` with `Cache-Control: no-cache` plus `X-Content-Type-Options` and `Referrer-Policy` headers.
   - CSS and JS are served from `SITE_CSS` and `SITE_JS`.
   - The portrait, PDF, OG card, and project screenshots are served from the loaded bytes; the PDF is sent inline with `Content-Disposition`.
   - Unknown paths return `404`.

| Route | Response |
| --- | --- |
| `/` and `/index.html` | Rendered portfolio HTML (`text/html`) |
| `/style.css` | `SITE_CSS` (`text/css; charset=utf-8`) |
| `/script.js` | `SITE_JS` (`text/javascript; charset=utf-8`) |
| `/assets/profile.jpg` | Portrait (`image/jpeg`) |
| `/Aditya-2027.pdf` | CV PDF (`application/pdf`, inline) |
| `/favicon.svg` | Inline monogram favicon (`image/svg+xml`) |
| `/robots.txt` | Allow-all robots file (`text/plain`) |
| `/assets/og-card.png` | Social preview image (`image/png`) |
| `/assets/projects/bugrewind-light.png` | BugRewind light-mode screenshot (`image/png`) |
| `/assets/projects/bugrewind-dark.png` | BugRewind dark-mode screenshot (`image/png`) |
| `/assets/projects/devtrack-light.png` | DevTrack light-mode screenshot (`image/png`) |
| `/assets/projects/devtrack-dark.png` | DevTrack dark-mode screenshot (`image/png`) |
| `/assets/projects/testafterlife-light.png` | TestAfterlife light-mode screenshot (`image/png`) |
| `/assets/projects/testafterlife-dark.png` | TestAfterlife dark-mode screenshot (`image/png`) |

### Static export flow

`blood run portfolio.export.main` runs `export.blood`:

1. Creates `dist/`, `dist/assets/`, and `dist/assets/projects/`.
2. Writes `index.html`, `style.css`, `script.js`, `favicon.svg`, and `robots.txt`.
3. Copies the portrait, CV, Open Graph card, and project screenshots into `dist/`.
4. Runs a built-in smoke check that confirms the HTML references the stylesheet, script, favicon, portrait, CV, OG image, and project screenshots, and that every exported asset is non-empty.

HTML uses relative paths (`style.css`, `script.js`, `assets/profile.jpg`, `Aditya-2027.pdf`, `assets/og-card.png`, `assets/projects/*.png`), so the exported `dist/` works from a subpath or even opened directly from disk.

### Frontend features

- VS Code Dark+ / Light+ themes with system-preference mode, cross-tab sync, and an inline pre-paint theme bootstrap.
- Resizable Explorer and right-hand Outline panels with saved widths and keyboard support; the Outline toggle lives at the right end of the breadcrumb bar.
- Collapsible Explorer workspace/assets folders with persisted state.
- Featured work cards with real GitHub Pages screenshots that swap to match the active light/dark theme, live-demo links, project category filters, project detail `<dialog>`, experience list/timeline toggle, and tech-stack filters.
- Command palette (`Ctrl/Cmd+K`), project/section search (`Ctrl/Cmd+Shift+F`), theme shortcut (`Ctrl/Cmd+B`), and `F6` focus cycling.
- Contact form validation that submits directly from the page through Web3Forms (`api.web3forms.com/submit`) on desktop and mobile, showing an in-page sending state, sent confirmation, or an error with the direct email address; no Gmail popup or mail app is required.
- Animated hero, scroll progress, scroll reveals, project card motion, and watermark drift, all disabled or simplified under `prefers-reduced-motion`.
- Print stylesheet for a clean paper resume view.
- Responsive layouts for desktop, laptop, tablet, and phone widths.

---

## Getting started

### Prerequisites

- [Blood](https://github.com/anomalyco/blood), with toolchain **0.0.25** selected:

```sh
blood toolchain install 0.0.25
blood toolchain use 0.0.25
```

### Run locally

```sh
blood run portfolio.main
```

Then open <http://127.0.0.1:3000>.

### Build the static site

```sh
blood run portfolio.export.main
```

The output is written to `dist/`. Serve it with any static file server, for example:

```sh
python -m http.server 4173 --directory dist
```

### Build a standalone server binary

```sh
blood build portfolio.main -o portfolio.exe
```

### Run checks

```sh
blood test
blood check
blood lint
```

`tests.blood` contains the Blood unit tests. The Playwright browser smoke suite is run in CI from `.github/workflows/ci.yml`; to run it locally, install Playwright and Chromium, serve `dist/` on port 4173, then run:

```sh
NODE_PATH=<path-to-playwright-node_modules> PORTFOLIO_URL=http://127.0.0.1:4173/ node scripts/portfolio-smoke.cjs
```

If `PORTFOLIO_URL` is omitted, the script defaults to `http://127.0.0.1:4173/`.

---

## Editing content and assets

- **Text, projects, experience, links, skills:** edit `content.blood`. The renderer, tests, and route/asset constants all read from it.
- **Downloadable CV:** replace `assets/Aditya-2027.pdf` and keep the route/name constants in sync if the filename changes. The exporter copies this file to `dist/`.
- **Portrait:** replace `assets/profile.jpg`.
- **Social card:** replace `assets/og-card.png` (or regenerate it with `python scripts/make_og_card.py`).
- **Project screenshots:** replace the `assets/projects/{bugrewind,devtrack,testafterlife}-{light,dark}.png` files with fresh 1280×800 screenshots of each live GitHub Pages site; keep the `image_light` and `image_dark` constants in `content.blood` in sync.
- **Styling:** edit `styles.blood` (`SITE_CSS`); both Dark+ and Light+ tokens live at the top of the file.
- **Interactions:** edit `script.blood` (`SITE_JS`). It is plain browser JavaScript inside a Blood raw string.
- **Metadata/OG tags:** edit the `<head>` section of `render_page()` in `render.blood`.

After changes, rerun `blood test`, `blood check`, `blood run portfolio.export.main`, and the browser smoke checks.

---

## CI and deployment

`.github/workflows/ci.yml` runs on pushes and pull requests:

1. Installs Linux prerequisites (`clang`) and Blood.
2. Selects toolchain 0.0.25.
3. Runs `blood test`, `blood check`, and `blood lint`.
4. Exports the static site with `blood run portfolio.export.main`.
5. Installs Node.js 20 and Playwright in the runner temp directory, installs Chromium, serves `dist/` on port 4173, and runs `scripts/portfolio-smoke.cjs`.
6. Uploads the exported `dist/` directory as the `portfolio-dist` workflow artifact.

Production is deployed from `main` through the Vercel project `aditya-work` (`https://code-aditya.vercel.app`), which builds the checked-in `dist/` output. `dist/` is self-contained and can also be deployed to any static host; remaining optional items that need credentials or approved project material are tracked in `IMPROVEMENT_PLAN.md`.

---

## Notes

- All resume facts shown on the site are intentional and content-driven; there are no fabricated metrics or placeholder case studies. `IMPROVEMENT_PLAN.md` lists optional additions that require public URLs, approved project details, or a form backend.
- The CV served at `/Aditya-2027.pdf` is Aditya's real supplied PDF.
- The site's design blueprint and historical layout specification live in `PLAN.md`; current feature status lives in `IMPROVEMENT_PLAN.md`.
