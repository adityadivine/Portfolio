# PLAN.md — VS Code-Inspired Editorial Portfolio for Aditya Raj (Blood edition)

## 1. Project Overview & Objective

Build a high-craft, minimalist, dark-mode **VS Code / IDE-inspired portfolio website** for **Aditya Raj** (Full-Stack Software Engineer), written and served in the **Blood programming language** (v0.0.25).

The aesthetic merges an authentic code-editor shell (top tab bar, fixed left profile inspector, continuous line-number gutter, right scroll-spy outline, bottom status bar) with Swiss-editorial typography, hairline `1px` grid borders, and monochromatic contrast.

**Non-Negotiable Design Rules:**
- **Zero generic AI gradients, neon glows, or glassmorphism.** Stick strictly to matte obsidian/charcoal surfaces, crisp `1px` borders, and high-contrast monochrome typography.
- **Real data only.** Use only the verified details from Section 5. Do not invent fake client testimonials, fake metrics, or placeholder Lorem Ipsum.
- **IDE fidelity without clutter.** Functional, fast, keyboard-friendly, and responsive.

---

## 2. Tech Stack & Architecture (converted to Blood)

| Original plan (web) | Blood replacement |
|---|---|
| Next.js App Router + TypeScript | **Blood 0.0.25** single-page HTTP app (`pkg/http` + `pkg/html`) rendered server-side, plus a static exporter that writes `dist/` |
| React components | Blood render functions using `html.Buffer` (`open` / `close` / `element` / `void_element` / `text` / `raw_trusted`) |
| Tailwind CSS v4 tokens | Hand-written CSS custom properties in `styles.blood` (plain CSS, no framework), served at `/style.css` |
| `lucide-react` + `simple-icons` | Inline monochrome SVGs emitted by Blood helper functions; typographic monograms for language/named tech tiles |
| `framer-motion` | Vanilla JS + CSS transitions only (subtle, snappy micro-interactions; no scroll-reveal hide/show, no bounce) |
| `next/font/google` | `<link>` tags for **Inter** + **JetBrains Mono** with system-font fallbacks (site still looks right offline) |
| `src/data/portfolio.ts` | `content.blood` — single source of truth for all resume data |
| Contact form backend | Client-side direct submission to Web3Forms (`https://api.web3forms.com/submit`) with the access key in a hidden field and an in-page sent/error status; no Gmail popup or mail app needed, plus direct email/LinkedIn links as fallback |

### File Structure (actual Blood project)

```text
package.blood        # Package "portfolio": deps html + http, caps/grants, entry portfolio.main
content.blood        # Verified resume data: profile, links, projects, timeline, skills, tech, awards
render.blood         # html.Buffer page renderer, inline icon SVGs, section builders, favicon/robots
styles.blood         # SITE_CSS — design tokens, IDE shell, sections, mock previews, responsive rules
script.blood         # SITE_JS — clock, scroll-spy, tab sync, view toggle, copy toast, command palette, form
main.blood           # http.App layer "Portfolio", route table, main() on http://127.0.0.1:3000
export.blood         # portfolio.export.main — writes dist/ (index.html, style.css, script.js, assets)
tests.blood          # Content, render, and route tests (blood test)
assets/profile.jpg   # Portrait / avatar photo
assets/Aditya-2027.pdf  # Download CV target (replace with your own PDF anytime)
```

### Commands

```powershell
blood test                                # run unit tests (native engine)
blood check                               # type/diagnostic gate
blood lint                                # lint gate
blood build portfolio.main -o portfolio.exe   # standalone server binary
blood run portfolio.main                  # dev server on http://127.0.0.1:3000
blood run portfolio.export.main           # static export into dist/
```

### Routes served by the Blood app

| Path | Response |
|---|---|
| `/` and `/index.html` | Rendered single-page portfolio HTML (`Cache-Control: no-cache`) |
| `/style.css` | `SITE_CSS` (`text/css; charset=utf-8`) |
| `/script.js` | `SITE_JS` (`text/javascript; charset=utf-8`) |
| `/assets/profile.jpg` | Profile photo bytes (`image/jpeg`) |
| `/Aditya-2027.pdf` | CV PDF bytes (`application/pdf`) |
| `/favicon.svg` | Monochrome "AR" mark (`image/svg+xml`) |
| `/robots.txt` | `User-agent: * / Allow: /` |

Server notes: `http.serve(3000)` binds `127.0.0.1` only. Unknown paths return `404`. The static export writes the same assets into `dist/` with relative-friendly absolute paths (`/style.css`, `/script.js`, `/assets/...`).

---

## 3. Design System & Visual Tokens

| Token | Hex | Usage |
|---|---|---|
| `--bg-base` | `#0F0F0F` | Main editor canvas & outer shell |
| `--bg-panel` | `#121212` | Left sidebar, right index, top/bottom bars, modal |
| `--bg-card` | `#161616` | Project cards, tech stack tiles, inputs, preview frames |
| `--bg-card-hover` | `#1C1C1C` | Hover state for interactive tiles & buttons |
| `--border-subtle` | `#242424` | All `1px` structural grid dividers & card borders |
| `--border-strong` | `#383838` | Focused inputs, active button outlines |
| `--text-primary` | `#F5F5F5` | Primary headings, active tabs, bold emphasis |
| `--text-secondary` | `#8E8E8E` | Two-tone heading second half, body copy |
| `--text-muted` | `#525252` | Line numbers, code comments, watermarks, meta labels |
| `--accent-green-bg` | `#0D2618` | Status pill background |
| `--accent-green-text` | `#4ADE80` | Status dot & text, success toast/check |
| `--btn-primary-bg` | `#FFFFFF` | Primary CTA background (Email me, Send message, View all on GitHub) |
| `--btn-primary-text` | `#0F0F0F` | Primary CTA text |

**Typography Rules**
- **Two-Tone Display Headings:** first part stark white, second part muted gray `#8E8E8E`:
  - Hero: `Full-Stack` (white) `/ Software Engineer` (muted)
  - About: `Inside My` (white) / `Engineering Core` (muted)
  - Contact: `Let's Work` (white) / `Together` (muted)
  - Section headings: `Featured` / `Work`, `Experience &` / `Education`, `What I` / `Do`, `Tech` / `Stack`, `Achievements &` / `Certifications`
  - Display font: Inter, weights 500–800, tracking `-0.03em`, line-height ~`1.02`
  - Body/UI chrome font: JetBrains Mono (400/500/600), 11–13px; body copy 13.5–15px Inter
- **Code Comments as Eyebrows:** every section opens with a muted monospace comment (`#525252`, 12px):
  - `<!-- Hero section -->`
  - `//// Featured work`
  - `<!-- About me section -->`
  - `// Experience & Education`
  - `// What I do`
  - `// My tech stack`
  - `// Achievements & Awards`
  - `<!-- Get In Touch -->`

---

## 4. Layout Blueprint (Desktop 3-Column IDE Shell)

### A. Top Tab Bar (`44px`, fixed top, `border-b: 1px #242424`, bg `#121212`)
- **Left (aligned with sidebar):** `Welcome to my world!` in 12px mono, hidden < 1024px.
- **Center-left:** scrollable file tabs with 14px inline SVG icons:
  - `aditya.info` — active by default; scrolls to top
  - `work.done` — smooth-scrolls to Featured Work
  - `stack.json` — smooth-scrolls to Tech Stack
  - Active tab: white text, `#0F0F0F` background, 2px white top indicator. Tab highlight also syncs while scrolling (work → `work.done`, tech stack → `stack.json`, otherwise `aditya.info`).
- **Right:**
  - Command palette button (`⌘K`, opens palette; hidden < 700px, `Ctrl/Cmd+K` still works)
  - Removed the CBA status pill from the application bar at Aditya's request.
  - Live clock: `Bengaluru, IN • My time: HH:MM:SS AM/PM` (JS updates every second in `Asia/Kolkata`, 12h) — hidden < 1024px

### B. Left Sidebar (`270px` wide, fixed below tab bar, above status bar; bg `#121212`, `border-r: 1px #242424`)
- **Profile block:** 44×44 rounded-square avatar (`assets/profile.jpg`, grayscale → color on hover) + `Aditya Raj` (14px bold) + `Full-Stack Software Engineer` (11px muted).
- **Short monospace bio** (12px, relaxed leading): "I build clean, scalable web products — from pixel-tuned interfaces to resilient APIs and data layers."
- **Metadata list** (12px mono, 14px inline SVG icons):
  - Briefcase: `Commonwealth Bank`
  - MapPin: `Bengaluru, Karnataka, India`
  - GraduationCap: `B.Tech CSE • 9.965 CGPA`
  - Mail: `adityadivinepc@gmail.com` (mailto link + copy icon button → clipboard + toast)
  - Phone: `+91 6205345832` (`tel:+916205345832`)
- **Download CV split button:** bordered two-cell control — left `Download CV`, right download icon cell separated by 1px divider. Links to `/Aditya-2027.pdf` (`download` attribute).
- **Bottom pinned Get in.touch block** (`margin-top: auto`, top hairline border): small tab-like label `Get in.touch` with subtle bottom underline; 2-button row: white **Email me** (`mailto:`) + outlined dark **GitHub** (new tab).

### C. Center Editor Viewport (fluid, scrolls with page)
- **Left gutter:** `56px` rail with right-aligned monospace line numbers (`#525252`, 11px, 24px line-height) generated by JS to span the full editor content height (recalculated on resize/fonts load). Hidden < 640px.
- **Content column:** max readable measure ~`900px`, padding `0 56px 88px 40px`; all sections sequential.
- **Sections:** Hero → Featured Work → Watermark `SINCE 2022` → About me → Experience & Education → What I do → Tech Stack → Achievements & Certifications → Watermark `KEEP BUILDING` → Contact (`section` blocks separated by `1px #242424` top borders).

### D. Right Sidebar (`190px`, fixed right, bg `#121212`, `border-l: 1px #242424`, visible ≥ 1280px)
- Header `Index` (12px mono, muted, bottom hairline).
- Scroll-spy links: `Work`, `About me`, `Experience`, `What I do`, `Tech stack`, `Awards`, `Contact me`.
- Active item: pure white `#F5F5F5` + 2px solid white left border; hover white.

### E. Bottom Status Bar (`28px`, fixed bottom, `border-t: 1px #242424`, bg `#121212`)
- **Left (11px mono, 12px icons):** branch icon `main*` • `UTF-8` • `Blood` (language-mode slot; replaces the mockup's "TypeScript React" since this site is Blood) • `Bengaluru, IN`. Secondary items hide < 640px.
- **Right:** crisp monochrome icon links for LinkedIn, GitHub, LeetCode (new tab, `aria-label`s).

### F. Responsive Behavior
- **< 1280px:** right `Index` hidden; a horizontally scrollable sticky jump-pill bar appears under the tab bar inside the editor with the same 7 scroll-spy links.
- **< 1024px:** left sidebar becomes a compact static top profile card above the editor (metadata in 2 columns, actions in a row); tab-bar welcome text hidden; editor margins removed.
- **< 760px:** project grid → 1 column; list view falls back to stacked cards; about/contact grids stack.
- **< 640px:** line-number gutter hidden; metadata 1 column; touch actions full-width; status bar condenses.
- Breakpoints verified at 1440, 1280, 1024, 768, 390px. `prefers-reduced-motion` disables pulse/smooth scroll.

---

## 5. Exact Content Mapping (Verified from Aditya-2027.pdf)

### Hero (`<!-- Hero section -->`)
- **Headline:** `Full-Stack / Software Engineer`
- **Subtitle:** "Building scalable and responsive web applications using React.js, Node.js, Express.js, PostgreSQL, Prisma, and MongoDB—with a strong foundation in TypeScript, RESTful APIs, and JWT / OAuth 2.0 / OIDC authentication."
- **Actions:** white `View featured work` → `#work`; outlined `Get in touch` → `#contact`.

### Featured Work (`//// Featured work`)
Header row: two-tone heading + Grid/List toggle (top-right; 2 icon buttons, `aria-pressed`, persists in `localStorage`). Each card: top bar (project title left, ↗ arrow right → repo), monochrome CSS/HTML wireframe preview, concise description + monospace tech stack pills.

1. **DEVTRACK** — *Developer Productivity Platform*
   - "Full-stack developer tracking platform to manage DSA progress and job applications with dynamic UI updates and persistent data handling."
   - Stack: React.js, Node.js, Express.js, MongoDB, JavaScript, Bootstrap, HTML, CSS
   - Repo: https://github.com/adityadivine/DevTrack
2. **WANDERLUST** — *Hotel Booking Platform*
   - "Full-stack hotel booking platform with dynamic listings, CRUD operations, and RESTful API integration for seamless data handling."
   - Stack: same 8 as above · Repo: https://github.com/adityadivine/WanderLust
3. **OMNIFOOD** — *Responsive Food Delivery Web App*
   - "Responsive food delivery website built with modern UI/UX design principles, ensuring cross-device compatibility and optimized user experience."
   - Stack: same 8 as above · Repo: https://github.com/adityadivine/Omnifood
4. **MORE ON GITHUB** — 4th grid slot for 2×2 symmetry
   - "Explore additional repositories, experiments, and open-source work directly on GitHub."
   - Link: https://github.com/adityadivine · Preview: monochrome terminal mockup
- **Bottom-right CTA:** caption `//// Explore the full collection of my engineering work.` + white button `View all on GitHub ↗`.

### Watermark Divider 1
Giant low-contrast `#181818` typography `SINCE 2022` + a diagonal slash hatch row (`////...`, mono, `#1d1d1d`, clipped).

### About Me (`<!-- About me section -->`)
- **Headline:** `Inside My / Engineering Core`
- **Paragraph 1:** "I'm a **Full-Stack Software Engineer** at **Commonwealth Bank** working within Risk and Finance Technology as part of the Capital and Provisioning Modelling crew." (bold phrases get subtle `#222` background highlight + underline)
- **Paragraph 2:** "I graduated with a B.Tech in CSE (Specialization in Cybersecurity) from SRM Institute of Science and Technology with a 9.965 CGPA, and previously led CHIPSET, SRM RMP's oldest 100+ member technical club."
- **Right column:** portrait `assets/profile.jpg` (4:5 frame, grayscale → color on hover) + `Follow me:` LinkedIn / GitHub / LeetCode icon buttons + Download CV split button.

### Experience & Education (`// Experience & Education`)
Hairline-bordered table rows (Period | Role/Degree | Organization & details):

| Period | Role / Degree | Organization & details |
|---|---|---|
| Aug 2026 – Present | Graduate Software Engineer | Commonwealth Bank — Risk & Finance Tech (Capital & Provisioning Modelling crew); Winner of Launchpad '26 Hackathon |
| Sept 2022 – Nov 2025 | President | CHIPSET (SRM RMP's Oldest Technical Club) — Led 100+ member tech community, hackathons, workshops & initiated Competitive Programming domain |
| June 2022 – May 2026 | B.Tech CSE (Spl. Cybersecurity) | SRM Institute of Science and Technology — CGPA: 9.965 |
| 2019 – 2021 | Class X (84.6%) & Class XII (82.6%) | Asian School, CBSE |

### What I Do (`// What I do`)
Numbered blocks with 3-column bullet grids (1 column < 820px):
1. **Full-Stack Web Development** — `React.js & TypeScript UIs` · `Responsive Tailwind & Bootstrap` · `Dynamic state & CRUD flows`
2. **Backend, APIs & Security** — `Node.js & Express.js services` · `RESTful API architecture` · `JWT, OAuth 2.0, OIDC & bcrypt`
3. **Databases, DevOps & AI** — `PostgreSQL, MongoDB & MySQL` · `Prisma, Drizzle, Mongoose, Sequelize` · `Docker, Kubernetes, GitHub Actions & RAG`

### Tech Stack (`// My tech stack`)
Square hairline tiles (6 cols desktop → 4 → 3 → 2 on mobile), each tile: name top-left (11px muted), centered 28px monochrome icon/monogram, category tag bottom-right (10px muted). 22 tiles in order:

| # | Tool | Cat | Mark | # | Tool | Cat | Mark |
|---|---|---|---|---|---|---|---|
| 1 | C | Lang | glyph `C` | 12 | MongoDB | DB | leaf SVG |
| 2 | C++ | Lang | glyph `C++` | 13 | MySQL | DB | glyph `My` |
| 3 | Python | Lang | glyph `Py` | 14 | Prisma | ORM | prism SVG |
| 4 | JavaScript | Lang | glyph `JS` | 15 | Drizzle | ORM | slant-lines SVG |
| 5 | TypeScript | Lang | glyph `TS` | 16 | Docker | DevOps | container SVG |
| 6 | SQL | Lang | glyph `SQL` | 17 | Kubernetes | DevOps | wheel SVG |
| 7 | React.js | FE | atom SVG | 18 | GitHub Actions | DevOps | play-circle SVG |
| 8 | Tailwind CSS | FE | waves SVG | 19 | Git | DevOps | branch SVG |
| 9 | Node.js | BE | hexagon SVG | 20 | JWT / OAuth 2.0 | Auth | shield SVG |
| 10 | Express.js | BE | glyph `ex` | 21 | RAG | AI | chip SVG |
| 11 | PostgreSQL | DB | database SVG | 22 | VS Code | Tool | code-brackets SVG |

### Achievements, Awards & Certifications (`// Achievements & Awards`)
Two-column structured layout:
- **Honors & Awards** (3 items):
  1. Launchpad '26 Hackathon Winner — Commonwealth Bank • 2026
  2. Academic Topper (9.965 CGPA) — Rank 2 Sem 1, Rank 1 every subsequent semester • 2022–2026
  3. Smart India Hackathon 2024 — Led Wasteless Wizards (College-nominated team) • 2024
- **Certifications** (4 items):
  1. AI Fluency Framework & Foundations — Anthropic
  2. Claude 101 — Anthropic
  3. Claude Code in Action — Anthropic
  4. Build Responsive & Real World Websites — Udemy (Jonas Schmedtmann)

### Watermark Divider 2
Giant `#181818` `KEEP BUILDING` with slash hatch row (hatch above text).

### Contact (`<!-- Get In Touch -->`)
- **Left:** headline `Let's Work / Together`; short lead line; direct fallback links (`adityadivinepc@gmail.com`, `linkedin.com/in/adityadivine`) with ↗ icons.
- **Right:** minimal dark form — bottom-border-only transparent inputs, 10.5px uppercase mono labels:
  - Row 1: First Name | Last Name (both required)
  - Row 2: Email address (type=email, required)
  - Row 3: Subject
  - Row 4: Message (textarea, required)
  - Submit: white button `Send message` with send icon; JS prevents default, validates required fields, and posts a `FormData` payload (`access_key`, `subject`, `from_name`, `name`, `email`, `replyto`, `message`) directly to `https://api.web3forms.com/submit` on desktop and mobile. The button switches to `Sending…` while the request is in flight, then the form resets and the status line shows `Message sent. Thanks — I'll get back to you soon.` on success, or an error pointing to the direct email address on failure. A hidden `botcheck` honeypot field guards against spam. Status line has `role="status"`/`aria-live="polite"`.

---

## 6. Interactive Polish & Details (vanilla JS in `script.blood`)

- **Live IST Clock:** renders `Bengaluru, IN • My time: HH:MM:SS AM/PM` via `Intl.DateTimeFormat` with `timeZone: 'Asia/Kolkata'`, `hour12: true`, updates every second.
- **Active Tab Sync + smooth scroll:** clicking `aditya.info` scrolls to top, `work.done` → `#work`, `stack.json` → `#tech-stack`; scroll-spy updates the active tab + `aria-current`.
- **Scroll-spy:** `IntersectionObserver` over `main section[id]` (`rootMargin: -45% 0px -50% 0px`) drives both the right `Index` links and the mobile jump pills (`.active` class).
- **Grid / List toggle:** toggles `.is-list` on `#work-grid`, updates `aria-pressed`, persists choice under `localStorage` key `portfolio-work-view` (wrapped in try/catch).
- **Copy Email Feedback:** copy buttons (`[data-copy-email]`) use `navigator.clipboard.writeText` with a hidden-textarea `execCommand('copy')` fallback; on success a VS Code-style toast slides in bottom-right above the status bar (check icon + `Copied to clipboard`) for 2s.
- **Command Palette (`Ctrl+K` / `Cmd+K`, button `⌘K`):** modal overlay with search input, filtered list, ↑/↓ selection, Enter to run, Esc/backdrop to close, focus restored on close. Commands: jump to 7 sections, `Copy email address`, `Download CV`, `Open GitHub`, `Open LinkedIn`, `Open LeetCode`.
- **Line-number gutter:** `#gutter-lines` filled with `1..N` where `N = ceil(contentHeight / 24)`; recomputed on `resize` (debounced) and `document.fonts.ready`.
- **Hero portrait fallback:** `.portrait-frame` keeps a `#161616` background if the image is missing.
- **Accessibility:** skip link to `#main`, semantic landmarks (`header`, `aside`, `main`, `footer`, `nav`), `aria-label`s on all icon-only links/buttons, visible `:focus-visible` white outline, `aria-hidden` on decorative mocks/icons, `prefers-reduced-motion` respected.

---

## 7. Static Assets Checklist

- `assets/profile.jpg` — profile photo (already present; used for sidebar avatar + about portrait).
- `assets/Aditya-2027.pdf` — CV PDF generated from the verified resume data above (replace with your own anytime; served at `/Aditya-2027.pdf` and exported to `dist/Aditya-2027.pdf`).
- Project previews are pure CSS/HTML wireframes (no screenshots required).

---

## 8. Implementation Checklist (Blood order)

1. `package.blood` — deps `html` + `http` with caps/grants; entry `portfolio.main`.
2. `content.blood` — all verified data as Blood structs/functions (profile constants, `socials()`, `projects()`, `experience()`, `capabilities()`, `tech_stack()`, `awards()`, `certifications()`).
3. `render.blood` — `render_page() -> html.Buffer`; inline icon/tech SVG helpers; components: tab bar, sidebar, hero, work grid + CSS previews, watermarks, about, experience rows, capabilities, tech tiles, awards/certs, contact form, status bar, command palette overlay, toast container; `FAVICON_SVG`, `ROBOTS_TXT`.
4. `styles.blood` — `SITE_CSS` with all tokens/layout/components/responsive rules above.
5. `script.blood` — `SITE_JS` implementing clock, tabs, scroll-spy, view toggle, copy toast, palette, form, gutter.
6. `main.blood` — route table (`/`, `/index.html`, `/style.css`, `/script.js`, `/assets/profile.jpg`, `/Aditya-2027.pdf`, `/favicon.svg`, `/robots.txt`), `route_response(route, profile, cv)`, `layer Portfolio(profile, cv): http.App`, `main()`; load profile + CV bytes from `assets/` at startup (missing files degrade to 404).
7. `export.blood` — `portfolio.export.main` writes `dist/index.html`, `style.css`, `script.js`, `favicon.svg`, `robots.txt`, `assets/profile.jpg`, `Aditya-2027.pdf`.
8. `tests.blood` — content assertions, render assertions (`html.Buffer.error` is none + key strings), route/response assertions.
9. Verify: `blood test`, `blood check`, `blood lint`, `blood build portfolio.main -o portfolio.exe`, run server, curl every route, static export smoke test, browser check at 1440 / 1024 / 390px with zero console errors.
