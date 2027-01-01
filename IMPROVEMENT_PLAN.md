# Portfolio Improvement Plan and Status

The workbench keeps the portfolio's VS Code Dark+/Light+ palette and verified resume content. This status separates completed product work from work that needs public URLs, credentials, or approved project material.

## Completed

### VS Code workbench fidelity

- [x] Added the `Aditya Codes < / >` wordmark with blue brackets and a red slash, application bar, menu actions, Activity Bar, Explorer tree, breadcrumbs, and rounded VS Code style tabs.
- [x] Explorer entries navigate to the matching section or real static asset. Profile details remain available in a collapsible Explorer panel.
- [x] Search opens the command palette, which searches section commands and project details. `Ctrl/Cmd+K` opens commands; `Ctrl/Cmd+Shift+F` opens search; `F6` moves focus.
- [x] Made the Explorer workspace and assets folders collapsible, with their open state saved between visits.
- [x] Kept the Explorer toggle in the Activity Bar and moved the right-panel toggle to the right end of the breadcrumb line with a large triangle that flips between open and closed states. The Activity Bar and Explorer start alongside the editor tab strip, so the Explorer icon stays visible and the panes share one top edge.
- [x] Removed the right-panel quick contact form so the right panel stays focused on the section Outline; the full contact form remains in the editor.
- [x] Made the Explorer divider resize through a wider range and collapse the sidebar smoothly when dragged past its collapse point. Moved the portrait to the top of Explorer and removed the tab-strip welcome text.
- [x] Removed the duplicate Search activity icon, redundant footer theme control and location, and section shortcuts from the Activity Bar. The top-bar Search and theme control are the single entry points for those actions.
- [x] Aligned editor tabs over the editor and centered the content column to use the middle pane evenly.
- [x] Kept only the functional Help item in the application menu.
- [x] Expanded the command palette launcher into a search field. It now smoothly grows from the launcher's position into the centered palette over 640 ms and reverses on close. `Ctrl/Cmd+K` opens it; `Ctrl/Cmd+B` switches between Dark+ and Light+.
- [x] Slowed the Explorer close animation and synchronized its divider-collapse delay for a smoother transition.
- [x] Moved the command launcher, local clock, and theme switch into the application title bar; removed the CBA status pill and duplicate window title. Compact mobile rules keep the controls usable on phone widths.
- [x] Kept status items that are plain information as text and social links actionable.
- [x] Preserved the blue-free active-tab top edge, syntax colors, Dark+/Light+ modes, system preference, and cross-tab theme sync.
- [x] Added responsive rules for desktop, laptop, tablet, and phone layouts. Reduced-motion settings remain supported.
- [x] Tightened phone layouts so the command palette and application bar stay inside the viewport, and made the responsive right panel scale with the window.
- [x] Added alternating scroll-in motion for project cards and moved About Me directly below the hero.
- [x] Switched the contact form to open a prefilled Gmail draft on desktop (same-tab Gmail fallback when popups are blocked, `mailto:` as a last resort) and to hand off to the device mail app with a prefilled `mailto:` draft on phones and tablets.
- [x] Removed the contact colophon line from the page.
- [x] Updated the Explorer tree caret alignment, rounded all four active-tab corners, and styled the CHIPSET wordmark's lowercase orange i.
- [x] Replaced the downloadable CV with the exact `Aditya-2027.pdf` supplied by Aditya.

### Portfolio features

- [x] Replaced the featured project slate with BugRewind, DevTrack, TestAfterlife, and a More on GitHub card, using live GitHub Pages screenshots, accurate stacks, live-demo links, and updated project filters.
- [x] Added paired light-mode and dark-mode screenshots for each featured project and switched previews automatically with the portfolio theme.
- [x] Made motion snappier across reveals, layout transitions, hero typing, and ambient loops while preserving reduced-motion support.
- [x] Added accessible project detail dialogs with the verified project summary, stack, repository link, and conditional live-demo link.
- [x] Added technology filters and a list/timeline toggle for experience and education.
- [x] Added a Commonwealth Bank role snapshot using details already present in the portfolio.
- [x] Added clear clipboard and CV download feedback, and retained contact validation and mailto status feedback.
- [x] Added a print stylesheet for a clean paper version of the portfolio.
- [x] Created a 1200×630 VS Code inspired Open Graph card at `assets/og-card.png` and added image metadata.

### Reliability and checks

- [x] Added a static export smoke check for the HTML, stylesheet, script, favicon, portrait, CV, Open Graph image, and project screenshots.
- [x] Added a GitHub Actions workflow for Blood tests/check/lint, static export, Playwright browser smoke checks, and a downloadable `dist/` artifact.
- [x] Added responsive browser checks at 1280, 1024, 768, and 390 pixels, plus navigation, theme, filters, project dialog, panel toggles, contact validation, focus, and button-label checks.
- [x] Extended browser smoke coverage for collapsible Explorer folders, panel close/reopen, keyboard resizing, the wide command launcher, theme shortcut, and actionable menu entries.
- [x] Added browser checks for repeated palette animation, conditional no-results messaging, and mobile title-bar controls at phone width.
- [x] Checked the theme text contrast tokens: primary, secondary, and muted text are at least 4.5:1 against their theme background; focus colors exceed 3:1.
- [x] Kept system font fallbacks so the page stays readable when remote fonts are blocked.

## Needs information or access

- [ ] **Deeper professional case study:** provide non-confidential project details and outcomes you approve for publication. The current role snapshot uses only existing resume facts.
- [ ] **Certificate links:** provide public credential URLs; certificate names are already listed.
- [ ] **Contact delivery:** choose a form provider or mail service and provide its configuration before replacing the mailto flow with a server endpoint. Server-side validation and spam protection depend on that endpoint.
- [ ] **Social preview verification:** provide the public site URL so the Open Graph image can use an absolute URL and be checked by social preview tools.
- [x] **Publishing:** production deploys run through the Vercel project `aditya-work` from `main` (`https://code-aditya.vercel.app`); CI verifies the Blood checks, export, and browser smoke suite.

## Verification result

`blood test`, `blood check`, and `blood lint` pass. `blood run portfolio.export.main` passes its static export smoke check. Exported and smoke-check JavaScript syntax passes. Playwright checks are configured in GitHub Actions and pass locally against both the static export and the Blood server using the installed Chrome browser.
