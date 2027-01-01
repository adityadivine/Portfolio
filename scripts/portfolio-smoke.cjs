'use strict';

const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const baseURL = process.env.PORTFOLIO_URL || 'http://127.0.0.1:4173/';

async function namedButtons(page) {
  return page.locator('button').evaluateAll((buttons) => buttons
    .map((button) => ({
      name: (button.getAttribute('aria-label') || button.innerText || button.title || '').trim(),
      text: button.outerHTML.slice(0, 140),
    }))
    .filter((button) => !button.name));
}

async function chooseTheme(page, command) {
  await page.keyboard.press('Control+k');
  await page.locator(`[data-cmd="${command}"]`).click();
}

function formField(postData, name) {
  const match = String(postData || '').match(new RegExp(`name="${name}"\\r?\\n\\r?\\n([^\\r\\n]*)`));
  return match ? match[1] : '';
}

async function stubWeb3Forms(page) {
  const requests = [];
  await page.route('https://api.web3forms.com/submit', async (route) => {
    const request = route.request();
    requests.push({ method: request.method(), postData: request.postData() || '' });
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify({ success: true, message: 'Email sent' }),
    });
  });
  return requests;
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const desktop = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const pageErrors = [];
    desktop.on('pageerror', (error) => pageErrors.push(error.message));
    const response = await desktop.goto(baseURL, { waitUntil: 'domcontentloaded' });
    assert(response && response.ok(), `Portfolio returned ${response && response.status()}`);
    assert.match(await desktop.title(), /Aditya Raj/);
    for (const selector of ['.app-titlebar', '.activity-bar', '.sidebar', '#main']) {
      await desktop.locator(selector).waitFor({ state: 'visible' });
    }
    const brand = await desktop.locator('.app-brand').innerText();
    assert.match(brand, /aditya codes/i);
    assert.equal((await desktop.locator('.app-brand-mark').innerText()).replace(/\s+/g, ''), '</>');
    assert.equal(await desktop.locator('.tab.is-active').evaluate((tab) => getComputedStyle(tab).borderTopLeftRadius), '8px');
    assert.equal(await desktop.locator('.tab:not(.is-active)').first().evaluate((tab) => getComputedStyle(tab).borderTopLeftRadius), '0px');
    const activeTabContrast = await desktop.evaluate(() => {
      const tab = getComputedStyle(document.querySelector('.tab.is-active')).backgroundColor;
      const bar = getComputedStyle(document.querySelector('.tabbar')).backgroundColor;
      return tab !== bar;
    });
    assert(activeTabContrast, 'The active tab should have a distinct background from the tab bar');
    assert.equal(await desktop.locator('.tab:not(.is-active)').first().evaluate((tab) => getComputedStyle(tab).borderRightWidth), '1px');
    assert.equal(await desktop.locator('.app-title').count(), 0, 'The duplicate portfolio window title should be removed');
    for (const selector of ['#palette-open', '#theme-toggle']) {
      assert.equal(await desktop.locator(`.titlebar-tools ${selector}`).count(), 1, `${selector} should be in the top bar`);
    }
    assert.equal(await desktop.locator('.status-pill').count(), 0, 'The CBA status pill should be removed');
    assert.equal(await desktop.locator('.sidebar').evaluate((sidebar) => sidebar.firstElementChild.classList.contains('sidebar-profile-head')), true,
      'The portrait should be at the top of Explorer');
    assert.equal(await desktop.locator('[data-activity="Search"]').count(), 0, 'The Activity Bar should not duplicate the command search');
    assert.equal(await desktop.locator('.activity-bar .activity-button').count(), 1, 'The Explorer should be the only Activity Bar control');
    assert.equal(await desktop.locator('.statusbar [data-theme-settings]').count(), 0, 'Theme control should not be duplicated in the status bar');
    assert.equal(await desktop.locator('.titlebar-tools [data-index-toggle]').count(), 0, 'Right panel control should live on the breadcrumb line');
    assert.equal(await desktop.locator('.editor-breadcrumbs [data-index-toggle]').count(), 1, 'Right panel toggle should live on the breadcrumb line');
    assert.equal(await desktop.locator('.editor-breadcrumbs .breadcrumb-panel-toggle .panel-triangle').count(), 1, 'Right panel toggle should use a triangle icon');
    assert.equal(await desktop.locator('.hero-title').evaluate((title) => getComputedStyle(title, '::after').content), 'none', 'Hero title should not render a blinking caret');
    const heroCta = await desktop.locator('.hero-cta').evaluate((cta) => {
      const style = getComputedStyle(cta);
      const letters = Array.from(cta.querySelectorAll('.cta-char-track')).map((track) => {
        const trackStyle = getComputedStyle(track);
        return { name: trackStyle.animationName, iterations: trackStyle.animationIterationCount, delay: trackStyle.animationDelay };
      });
      return {
        background: style.backgroundColor,
        animation: style.animationName,
        iterations: style.animationIterationCount,
        fontSize: style.fontSize,
        paddingTop: style.paddingTop,
        paddingLeft: style.paddingLeft,
        label: cta.getAttribute('aria-label'),
        letterCount: letters.length,
        uniqueDelays: new Set(letters.map((letter) => letter.delay)).size,
        allRolling: letters.every((letter) => letter.name === 'ctaOdometer' && letter.iterations === 'infinite'),
      };
    });
    assert(heroCta.background === 'rgb(35, 134, 54)' && heroCta.animation === 'ctaPulse' && heroCta.iterations === 'infinite',
      `Get in touch button should have a green background and attention animation: ${JSON.stringify(heroCta)}`);
    assert(heroCta.fontSize === '13px' && heroCta.paddingTop === '8px' && heroCta.paddingLeft === '13px',
      `Get in touch button should have compact padding and larger text: ${JSON.stringify(heroCta)}`);
    assert(heroCta.label === 'Get in touch' && heroCta.letterCount === 10 && heroCta.uniqueDelays === 10 && heroCta.allRolling,
      `Get in touch button should have per-letter infinite odometer animation: ${JSON.stringify(heroCta)}`);
    assert.equal(await desktop.locator('.hero').evaluate((hero) => getComputedStyle(hero, '::before').content), 'none',
      'Hero background glow should be removed');
    const heroLogo = desktop.locator('.hero-cat');
    assert(await heroLogo.isVisible(), 'GitHub logo should be visible');
    assert.equal(await heroLogo.getAttribute('href'), 'https://github.com/adityadivine');
    assert.equal(await heroLogo.locator('.hero-github-gif').count(), 1);
    assert.equal(await desktop.locator('.watermark-centered .watermark-text').evaluate((el) => getComputedStyle(el).textAlign), 'center',
      'The University Rank 1 watermark should be centered');
    const desktopRoleCard = await desktop.locator('.role-snapshot').evaluate((card) => {
      const body = card.querySelector('.role-snapshot-body');
      const portrait = card.querySelector('.portrait-frame');
      if (!body || !portrait) return { valid: false };
      const cardRect = card.getBoundingClientRect();
      const bodyRect = body.getBoundingClientRect();
      const portraitRect = portrait.getBoundingClientRect();
      return {
        valid: portraitRect.left >= bodyRect.right && portraitRect.right <= cardRect.right + 1 && bodyRect.left >= cardRect.left - 1 && getComputedStyle(card).borderLeftWidth === '0px',
        borderLeft: getComputedStyle(card).borderLeftWidth,
        bodyRight: Math.round(bodyRect.right),
        portraitLeft: Math.round(portraitRect.left),
      };
    });
    assert(desktopRoleCard.valid, `Desktop role snapshot should show text left and portrait right: ${JSON.stringify(desktopRoleCard)}`);
    const aboutHighlights = await desktop.locator('#about .about-copy p').first().evaluate((p) => {
      const strongs = Array.from(p.querySelectorAll('strong'));
      return strongs.map((el) => ({ text: el.textContent, background: getComputedStyle(el).backgroundColor }));
    });
    assert(aboutHighlights.length === 2 && aboutHighlights[0].text === 'Full-Stack Software Engineer' && aboutHighlights[0].background === 'rgba(0, 0, 0, 0)',
      `Full-Stack Software Engineer should not have a highlight background: ${JSON.stringify(aboutHighlights)}`);
    const yellowHighlights = ['rgb(242, 204, 96)', 'rgb(255, 224, 138)'];
    assert(aboutHighlights[1].text === 'Commonwealth Bank' && yellowHighlights.includes(aboutHighlights[1].background),
      `Commonwealth Bank should keep a yellow highlight background: ${JSON.stringify(aboutHighlights)}`);
    const contentAlignment = await desktop.locator('.content-inner').evaluate((content) => {
      const inner = content.getBoundingClientRect();
      const frame = content.closest('.editor-content').getBoundingClientRect();
      const style = getComputedStyle(content.closest('.editor-content'));
      const areaLeft = frame.left + parseFloat(style.paddingLeft);
      const areaRight = frame.right - parseFloat(style.paddingRight);
      return Math.abs((inner.left + inner.right) / 2 - (areaLeft + areaRight) / 2);
    });
    assert(contentAlignment <= 1, `Main content should be centered in the editor; offset ${contentAlignment}px`);
    const menuChildren = await desktop.locator('.app-menu').evaluate((menu) => Array.from(menu.children).map((item) => ({
      tag: item.tagName,
      action: item.getAttribute('data-menu-action'),
    })));
    assert(menuChildren.length > 0 && menuChildren.every((item) => item.tag === 'BUTTON' && item.action),
      `Workbench menu should contain only actionable buttons: ${JSON.stringify(menuChildren)}`);
    const commandBoxWidth = await desktop.locator('#palette-open').evaluate((button) => button.getBoundingClientRect().width);
    assert(commandBoxWidth >= 220, `Desktop command box should be wide; got ${commandBoxWidth}px`);
    const tabsOffset = await desktop.evaluate(() => {
      const tabs = document.querySelector('.tabbar').getBoundingClientRect();
      const editor = document.querySelector('.editor').getBoundingClientRect();
      return Math.abs(tabs.left - editor.left);
    });
    assert(tabsOffset <= 1, `Editor tabs should start over the middle pane; offset ${tabsOffset}px`);

    // The empty state appears only for an empty result and the palette motion replays each time.
    await desktop.locator('#palette-open').click();
    const emptyState = desktop.locator('#palette-empty');
    assert.equal(await emptyState.isVisible(), false, 'The no-results message should start hidden');
    const paletteInput = desktop.locator('#palette-input');
    await paletteInput.fill('no-such-portfolio-command');
    assert.equal(await emptyState.isVisible(), true, 'The no-results message should appear for an unmatched search');
    await paletteInput.fill('work');
    assert.equal(await emptyState.isVisible(), false, 'The no-results message should hide after results return');
    await desktop.keyboard.press('Escape');
    for (let cycle = 0; cycle < 3; cycle += 1) {
      await desktop.keyboard.press('Control+k');
      await desktop.locator('#palette.is-open').waitFor({ state: 'visible' });
      const animationCount = await desktop.locator('#palette .palette').evaluate((panel) => panel.getAnimations().length);
      assert(animationCount > 0, `Palette expansion animation should play on open cycle ${cycle + 1}`);
      await desktop.keyboard.press('Escape');
      await desktop.locator('#palette.is-open').waitFor({ state: 'hidden' });
    }

    // Every button should have a usable accessible name.
    const unnamed = await namedButtons(desktop);
    assert.deepEqual(unnamed, [], `Unlabelled buttons: ${JSON.stringify(unnamed)}`);
    await desktop.keyboard.press('Tab');
    const focusVisible = await desktop.evaluate(() => !!document.activeElement && document.activeElement.matches(':focus-visible'));
    assert(focusVisible, 'Keyboard focus should have a visible focus state');

    // Explorer item updates the active editor breadcrumb and scroll position.
    await desktop.locator('[data-file="work.done"]').click();
    await desktop.locator('#active-breadcrumb').waitFor();
    assert.equal(await desktop.locator('#active-breadcrumb').innerText(), 'work.done');

    // Explorer workspace and assets folders collapse and expand accessibly.
    for (const [folder, controlledId] of [['workspace', 'explorer-files'], ['assets', 'explorer-assets']]) {
      const treeButton = desktop.locator(`[data-tree-toggle="${folder}"]`);
      const controlled = desktop.locator(`#${controlledId}`);
      await treeButton.click();
      assert.equal(await treeButton.getAttribute('aria-expanded'), 'false');
      assert.equal(await controlled.isHidden(), true);
      await treeButton.click();
      assert.equal(await treeButton.getAttribute('aria-expanded'), 'true');
      assert.equal(await controlled.isVisible(), true);
    }

    // Explorer toggles from its left rail, while the right panel toggle stays on the breadcrumb line.
    await desktop.locator('[data-activity="Explorer"]').click();
    await desktop.waitForFunction(() => document.documentElement.classList.contains('sidebar-hidden'));
    const collapsedTabsOffset = await desktop.evaluate(() => {
      const tabs = document.querySelector('.tabbar').getBoundingClientRect();
      const editor = document.querySelector('.editor').getBoundingClientRect();
      return Math.abs(tabs.left - editor.left);
    });
    assert(collapsedTabsOffset <= 1, `Collapsed tabs should stay aligned with the editor; offset ${collapsedTabsOffset}px`);
    assert.equal(await desktop.locator('html').evaluate((root) => root.classList.contains('sidebar-hidden')), true);
    await desktop.locator('[data-activity="Explorer"]').click();
    assert.equal(await desktop.locator('html').evaluate((root) => root.classList.contains('sidebar-hidden')), false);
    await desktop.locator('.editor-breadcrumbs [data-index-toggle]').click();
    assert.equal(await desktop.locator('html').evaluate((root) => root.classList.contains('index-hidden')), false);
    assert.equal(await desktop.locator('#right-panel').getAttribute('aria-hidden'), 'false');
    assert.equal(await desktop.locator('#right-panel .index-link:visible').count(), 7, 'Right panel should list all section outline links');
    assert.equal(await desktop.locator('#right-panel #quick-contact-form').count(), 0, 'Right panel should stay focused on the section outline');
    assert.equal(await desktop.locator('.editor-breadcrumbs [data-index-toggle]').getAttribute('aria-expanded'), 'true');
    await desktop.locator('.editor-breadcrumbs [data-index-toggle]').click();
    await desktop.waitForFunction(() => document.documentElement.classList.contains('index-hidden'));
    assert.equal(await desktop.locator('html').evaluate((root) => root.classList.contains('index-hidden')), true);
    assert.equal(await desktop.locator('.editor-breadcrumbs [data-index-toggle]').getAttribute('aria-expanded'), 'false');
    await desktop.locator('.editor-breadcrumbs [data-index-toggle]').click();
    assert.equal(await desktop.locator('html').evaluate((root) => root.classList.contains('index-hidden')), false);

    // Both panel separators support keyboard resizing and expose updated values.
    const explorerResize = desktop.locator('#sidebar-resize');
    const explorerBefore = await explorerResize.getAttribute('aria-valuenow');
    await explorerResize.focus();
    await desktop.keyboard.press('ArrowRight');
    assert.notEqual(await explorerResize.getAttribute('aria-valuenow'), explorerBefore);
    const rightPanelResize = desktop.locator('#index-resize');
    const rightPanelBefore = await rightPanelResize.getAttribute('aria-valuenow');
    await rightPanelResize.focus();
    await desktop.keyboard.press('ArrowLeft');
    assert.notEqual(await rightPanelResize.getAttribute('aria-valuenow'), rightPanelBefore);

    // Dragging the Explorer divider left past its collapse point closes it smoothly.
    const dividerBox = await explorerResize.boundingBox();
    assert(dividerBox, 'Explorer divider should be present while the panel is open');
    await desktop.mouse.move(dividerBox.x + dividerBox.width / 2, 420);
    await desktop.mouse.down();
    await desktop.mouse.move(dividerBox.x - 220, 420, { steps: 16 });
    await desktop.mouse.up();
    await desktop.waitForFunction(() => document.documentElement.classList.contains('sidebar-hidden'));
    await desktop.locator('[data-activity="Explorer"]').click();
    await desktop.waitForFunction(() => !document.documentElement.classList.contains('sidebar-hidden'));

    // Project filters hide and restore matching cards.
    await desktop.locator('[data-project-filter="frontend"]').click();
    assert.equal(await desktop.locator('.work-card:visible').count(), 3);
    await desktop.locator('[data-project-filter="backend"]').click();
    assert.equal(await desktop.locator('.work-card:visible').count(), 3);
    await desktop.locator('[data-project-filter="all"]').click();
    assert.equal(await desktop.locator('.work-card:visible').count(), 4);

    // Technology filters leave only tiles from the selected group.
    await desktop.locator('[data-file="stack.json"]').click();
    await desktop.locator('[data-tech-filter="frontend"]').click();
    const frontendTiles = desktop.locator('.tech-tile:visible');
    const frontendCount = await frontendTiles.count();
    assert(frontendCount > 0, 'Frontend technology filter should show matching tiles');
    assert.equal(await frontendTiles.evaluateAll((tiles) => tiles.every((tile) => tile.dataset.group === 'frontend')), true);
    await desktop.locator('[data-tech-filter="all"]').click();
    assert((await desktop.locator('.tech-tile:visible').count()) > frontendCount, 'All technologies should restore hidden tiles');

    // Experience list/timeline controls update the layout and pressed state.
    await desktop.locator('[data-file="experience.md"]').click();
    await desktop.locator('[data-xp-view="timeline"]').click();
    assert.equal(await desktop.locator('.xp-list').evaluate((list) => list.classList.contains('is-timeline')), true);
    assert.equal(await desktop.locator('[data-xp-view="timeline"]').getAttribute('aria-pressed'), 'true');
    await desktop.locator('[data-xp-view="list"]').click();
    assert.equal(await desktop.locator('.xp-list').evaluate((list) => list.classList.contains('is-timeline')), false);

    // Project details open as an accessible dialog and can be dismissed.
    await desktop.locator('[data-project-open="devtrack"]').click();
    const projectDialog = desktop.locator('#project-dialog');
    await projectDialog.waitFor({ state: 'visible' });
    assert.match(await projectDialog.locator('#project-dialog-title').innerText(), /DEVTRACK/);
    await projectDialog.locator('[data-project-close]').click();
    await projectDialog.waitFor({ state: 'hidden' });

    // The contact form starts level with the Get In Touch comment in the left column.
    await desktop.locator('#contact').scrollIntoViewIfNeeded();
    await desktop.waitForTimeout(800);
    const contactAlign = await desktop.evaluate(() => {
      const comment = document.querySelector('#contact .contact-copy > .code-comment').getBoundingClientRect();
      const form = document.querySelector('#contact-form').getBoundingClientRect();
      return { commentTop: Math.round(comment.top), formTop: Math.round(form.top), delta: Math.abs(comment.top - form.top) };
    });
    assert(contactAlign.delta <= 1,
      `Contact form should start at the same level as <!-- Get In Touch -->: ${JSON.stringify(contactAlign)}`);

    // The contact form validates required fields and clears errors as the user types.
    await desktop.locator('#send-btn').click();
    assert.match(await desktop.locator('#form-status').innerText(), /fill in your first name/i);
    assert.equal(await desktop.locator('#first-name').getAttribute('aria-invalid'), 'true');
    await desktop.locator('#first-name').fill('Aditya');
    assert.equal(await desktop.locator('#first-name').getAttribute('aria-invalid'), null);

    // A valid submission posts directly to Web3Forms and shows an in-page confirmation.
    await desktop.locator('#last-name').fill('Raj');
    await desktop.locator('#email').fill('aditya@example.com');
    await desktop.locator('#subject').fill('Hello');
    await desktop.locator('#message').fill('Test message');
    const web3Requests = await stubWeb3Forms(desktop);
    const popups = [];
    desktop.on('popup', (popup) => popups.push(popup));
    await desktop.locator('#send-btn').click();
    await desktop.waitForFunction(() => document.getElementById('form-status').textContent.includes('Message sent'));
    assert.equal(web3Requests.length, 1, 'Submitting a valid contact form should POST once to Web3Forms');
    assert.equal(web3Requests[0].method, 'POST');
    assert.equal(formField(web3Requests[0].postData, 'access_key'), '69fb03dc-2d10-43f8-bdf0-c8a560f78d77');
    assert.equal(formField(web3Requests[0].postData, 'subject'), 'Hello');
    assert.equal(formField(web3Requests[0].postData, 'from_name'), 'Aditya Raj');
    assert.equal(formField(web3Requests[0].postData, 'name'), 'Aditya Raj');
    assert.equal(formField(web3Requests[0].postData, 'email'), 'aditya@example.com');
    assert.equal(formField(web3Requests[0].postData, 'replyto'), 'aditya@example.com');
    assert.equal(formField(web3Requests[0].postData, 'message'), 'Test message');
    assert.equal(popups.length, 0, 'The contact form should not open Gmail or a mail app');
    assert.match(await desktop.locator('#form-status').innerText(), /Message sent/i);
    assert.equal(await desktop.locator('#send-btn').isDisabled(), false);
    assert.equal(await desktop.locator('#send-btn .btn-label').innerText(), 'Send message');
    assert.equal(await desktop.locator('#first-name').inputValue(), '', 'A successful submission should reset the form');

    // A failed submission keeps the message and shows an error with the direct email fallback.
    await desktop.unroute('https://api.web3forms.com/submit');
    await desktop.route('https://api.web3forms.com/submit', (route) => route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify({ success: false, message: 'Temporary failure' }),
    }));
    await desktop.locator('#first-name').fill('Aditya');
    await desktop.locator('#last-name').fill('Raj');
    await desktop.locator('#email').fill('aditya@example.com');
    await desktop.locator('#message').fill('Please keep this message');
    await desktop.locator('#send-btn').click();
    await desktop.waitForFunction(() => document.getElementById('form-status').textContent.includes('Could not send'));
    assert.match(await desktop.locator('#form-status').innerText(), /aditya\.swe\.work@gmail\.com/);
    assert.equal(await desktop.locator('#message').inputValue(), 'Please keep this message');
    assert.equal(await desktop.locator('#send-btn').isDisabled(), false);
    await desktop.unroute('https://api.web3forms.com/submit');

    // On phones, the form submits directly to Web3Forms too — no Gmail or mail-app handoff.
    const mobileContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
      hasTouch: true,
      isMobile: true,
    });
    const mobile = await mobileContext.newPage();
    mobile.on('pageerror', (error) => pageErrors.push(error.message));
    const mobileRequests = await stubWeb3Forms(mobile);
    const mobilePopups = [];
    mobile.on('popup', (popup) => mobilePopups.push(popup));
    const mobileResponse = await mobile.goto(baseURL, { waitUntil: 'domcontentloaded' });
    assert(mobileResponse && mobileResponse.ok(), `Mobile contact page failed to load: ${mobileResponse && mobileResponse.status()}`);
    await mobile.locator('#contact').scrollIntoViewIfNeeded();
    await mobile.locator('#first-name').fill('Aditya');
    await mobile.locator('#last-name').fill('Raj');
    await mobile.locator('#email').fill('aditya@example.com');
    await mobile.locator('#subject').fill('Hello from mobile');
    await mobile.locator('#message').fill('Test mobile message');
    await mobile.locator('#send-btn').click();
    await mobile.waitForFunction(() => document.getElementById('form-status').textContent.includes('Message sent'));
    assert.equal(mobileRequests.length, 1, 'Mobile submissions should POST directly to Web3Forms');
    assert.equal(formField(mobileRequests[0].postData, 'message'), 'Test mobile message');
    assert.equal(formField(mobileRequests[0].postData, 'subject'), 'Hello from mobile');
    assert.equal(mobilePopups.length, 0, 'Mobile submissions should not open Gmail or a mail app');
    assert.equal(await mobile.locator('#send-btn .btn-label').innerText(), 'Send message');
    assert.equal(await mobile.locator('#first-name').inputValue(), '');
    await mobileContext.close();

    assert.equal(await desktop.locator('[data-split-toggle]').count(), 0, 'The redundant split editor control should be removed');

    // Workbench menu shortcuts are discoverable and keyboard-operable.
    await desktop.locator('[data-menu-action="help"]').click();
    const shortcutToast = desktop.locator('.toast');
    await shortcutToast.waitFor({ state: 'visible' });
    assert.match(await shortcutToast.innerText(), /Ctrl\/Cmd\+K/);
    assert.match(await shortcutToast.innerText(), /F6/);
    await desktop.keyboard.press('F6');
    assert.equal(await desktop.evaluate(() => document.activeElement.matches('.activity-bar .activity-button')), true);
    await desktop.keyboard.press('Control+Shift+F');
    await desktop.locator('#palette.is-open').waitFor({ state: 'visible' });
    await desktop.keyboard.press('Escape');
    await desktop.locator('#palette.is-open').waitFor({ state: 'hidden' });

    // Explicit theme commands and system-following mode.
    await chooseTheme(desktop, 'theme-light');
    assert.equal(await desktop.locator('html').getAttribute('data-theme'), 'light');
    const previewMode = () => desktop.locator('.work-card .work-preview-shot').first().evaluate((preview) => {
      const light = preview.querySelector('.work-shot-light');
      const dark = preview.querySelector('.work-shot-dark');
      return { light: getComputedStyle(light).display, dark: getComputedStyle(dark).display };
    });
    assert.deepEqual(await previewMode(), { light: 'block', dark: 'none' }, 'Light theme should show light-mode screenshots');
    await desktop.emulateMedia({ colorScheme: 'dark' });
    await chooseTheme(desktop, 'theme-system');
    assert.notEqual(await desktop.locator('html').getAttribute('data-theme'), 'light');
    await chooseTheme(desktop, 'theme-dark');
    assert.notEqual(await desktop.locator('html').getAttribute('data-theme'), 'light');
    assert.deepEqual(await previewMode(), { light: 'none', dark: 'block' }, 'Dark theme should show dark-mode screenshots');
    await desktop.keyboard.press('Control+b');
    assert.equal(await desktop.locator('html').getAttribute('data-theme'), 'light');
    await desktop.keyboard.press('Control+b');
    assert.notEqual(await desktop.locator('html').getAttribute('data-theme'), 'light');

    for (const width of [1280, 1024, 768, 390]) {
      const responsive = await browser.newPage({ viewport: { width, height: width <= 768 ? 900 : 1000 } });
      responsive.on('pageerror', (error) => pageErrors.push(error.message));
      const responsiveResponse = await responsive.goto(baseURL, { waitUntil: 'domcontentloaded' });
      assert(responsiveResponse && responsiveResponse.ok(), `Page failed to load at ${width}px`);
      await responsive.locator('.app-titlebar').waitFor({ state: 'visible' });
      const dimensions = await responsive.evaluate(() => ({ viewport: document.documentElement.clientWidth, page: document.documentElement.scrollWidth }));
      assert(dimensions.page <= dimensions.viewport + 1, `Horizontal overflow at ${width}px: ${JSON.stringify(dimensions)}`);
      if (width <= 768) {
        await responsive.locator('.mobile-jump').waitFor({ state: 'visible' });
        assert.equal(await responsive.locator('.activity-bar').isVisible(), false);
      }
      if (width <= 520) {
        for (const selector of ['[data-sidebar-toggle]', '#palette-open', '#theme-toggle']) {
          assert.equal(await responsive.locator(`.titlebar-tools ${selector}`).isVisible(), true, `${selector} should stay usable at ${width}px`);
        }
        assert.equal(await responsive.locator('.editor-breadcrumbs [data-index-toggle]').isVisible(), true, `[data-index-toggle] should stay usable at ${width}px`);
        const rightToggleBox = await responsive.locator('.editor-breadcrumbs [data-index-toggle]').boundingBox();
        assert(rightToggleBox && rightToggleBox.x >= 0 && rightToggleBox.x + rightToggleBox.width <= width + 1,
          `Right panel toggle should stay inside the viewport at ${width}px: ${JSON.stringify(rightToggleBox)}`);
        assert.equal(await responsive.locator('.titlebar-tools .clock').isVisible(), width > 400,
          `The compact clock should match the available phone width at ${width}px`);
        const topbar = await responsive.locator('.app-titlebar').evaluate((bar) => ({ right: bar.getBoundingClientRect().right, toolsRight: bar.querySelector('.titlebar-tools').getBoundingClientRect().right }));
        assert(topbar.toolsRight <= topbar.right + 1, `Top bar tools overflow at ${width}px: ${JSON.stringify(topbar)}`);
        const profileClearance = await responsive.evaluate(() => {
          const crumbs = document.querySelector('.editor-breadcrumbs').getBoundingClientRect();
          const profile = document.querySelector('.sidebar-profile-head').getBoundingClientRect();
          const name = document.querySelector('.profile-name').getBoundingClientRect();
          return { crumbsBottom: crumbs.bottom, profileTop: profile.top, nameTop: name.top };
        });
        assert(profileClearance.profileTop >= profileClearance.crumbsBottom - 1 && profileClearance.nameTop >= profileClearance.crumbsBottom - 1,
          `Mobile profile header should clear the breadcrumb bar at ${width}px: ${JSON.stringify(profileClearance)}`);
        const portraitBox = await responsive.locator('.portrait-frame').boundingBox();
        assert(portraitBox && portraitBox.width <= 150, `Mobile About portrait should be small at ${width}px: ${JSON.stringify(portraitBox)}`);
        const mobileRoleCard = await responsive.locator('.role-snapshot').evaluate((card) => {
          const body = card.querySelector('.role-snapshot-body');
          const portrait = card.querySelector('.portrait-frame');
          if (!body || !portrait) return { valid: false };
          const bodyRect = body.getBoundingClientRect();
          const portraitRect = portrait.getBoundingClientRect();
          return {
            inside: true,
            sideBySide: portraitRect.left >= bodyRect.right && Math.abs(portraitRect.top - bodyRect.top) < bodyRect.height,
            verticallyCentered: Math.abs((portraitRect.top + portraitRect.height / 2) - (bodyRect.top + bodyRect.height / 2)) <= 1,
          };
        });
        assert(mobileRoleCard.inside && mobileRoleCard.sideBySide && mobileRoleCard.verticallyCentered,
          `Mobile role snapshot should keep text left and portrait right, vertically centered at ${width}px: ${JSON.stringify(mobileRoleCard)}`);
        await responsive.evaluate(() => window.scrollTo({ top: 2200, behavior: 'instant' }));
        await responsive.waitForTimeout(100);
        const stickyJump = await responsive.evaluate(() => {
          const jump = document.querySelector('.mobile-jump').getBoundingClientRect();
          const crumbs = document.querySelector('.editor-breadcrumbs').getBoundingClientRect();
          return { jumpTop: jump.top, crumbsBottom: crumbs.bottom, scrollY: window.scrollY };
        });
        assert(stickyJump.scrollY > 0 && Math.abs(stickyJump.jumpTop - stickyJump.crumbsBottom) <= 1,
          `Mobile jump bar should stay sticky under the breadcrumb row at ${width}px: ${JSON.stringify(stickyJump)}`);
        await responsive.evaluate(() => {
          const el = document.getElementById('contact');
          const y = el.getBoundingClientRect().top + window.scrollY - (window.innerHeight * 0.45) + 10;
          window.scrollTo({ top: y, behavior: 'instant' });
        });
        await responsive.waitForFunction(() => {
          const active = document.querySelector('.mobile-jump .jump-link.active');
          return active && active.getAttribute('data-spy') === 'contact';
        });
        await responsive.waitForFunction(() => {
          const bar = document.querySelector('.mobile-jump');
          const active = bar.querySelector('.jump-link.active');
          const barRect = bar.getBoundingClientRect();
          const activeRect = active.getBoundingClientRect();
          return activeRect.left >= barRect.left && activeRect.right <= barRect.right;
        });
        const autoScrolled = await responsive.evaluate(() => {
          const bar = document.querySelector('.mobile-jump');
          return { scrollLeft: Math.round(bar.scrollLeft), maxScroll: Math.round(bar.scrollWidth - bar.clientWidth) };
        });
        assert(autoScrolled.scrollLeft > 0,
          `Mobile jump bar should auto-scroll to show the active pill at ${width}px: ${JSON.stringify(autoScrolled)}`);
        await responsive.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        await responsive.waitForTimeout(100);
        await responsive.locator('.titlebar-tools [data-sidebar-toggle]').click();
        await responsive.waitForFunction(() => document.documentElement.classList.contains('sidebar-hidden'));
        assert.equal(await responsive.locator('html').evaluate((root) => root.classList.contains('sidebar-hidden')), true);
        await responsive.locator('.titlebar-tools [data-sidebar-toggle]').click();
        assert.equal(await responsive.locator('html').evaluate((root) => root.classList.contains('sidebar-hidden')), false);
        await responsive.locator('.editor-breadcrumbs [data-index-toggle]').click();
        await responsive.locator('.index-open-responsive .index').waitFor({ state: 'visible' });
        assert.equal(await responsive.locator('.editor-breadcrumbs [data-index-toggle]').isVisible(), true,
          `Right panel toggle should stay usable while the overlay is open at ${width}px`);
        const indexBox = await responsive.locator('.index-open-responsive .index').boundingBox();
        assert(indexBox && indexBox.width <= width * 0.46,
          `Mobile Outline overlay should stay narrow at ${width}px: ${JSON.stringify(indexBox)}`);
        await responsive.locator('.index-open-responsive .index .index-link').nth(2).click();
        await responsive.waitForFunction(() => document.documentElement.classList.contains('index-hidden'));
        assert.equal(await responsive.locator('html').evaluate((root) => root.classList.contains('index-hidden')), true);
        assert.equal(await responsive.locator('html').evaluate((root) => root.classList.contains('index-open-responsive')), false);
        assert.equal(await responsive.locator('.editor-breadcrumbs [data-index-toggle]').getAttribute('aria-expanded'), 'false');
        assert.equal(await responsive.locator('#right-panel').getAttribute('aria-hidden'), 'true');
        await responsive.locator('.editor-breadcrumbs [data-index-toggle]').click();
        await responsive.locator('.index-open-responsive .index').waitFor({ state: 'visible' });
        await responsive.mouse.click(20, 15);
        await responsive.waitForFunction(() => document.documentElement.classList.contains('index-hidden'));
        assert.equal(await responsive.locator('html').evaluate((root) => root.classList.contains('index-open-responsive')), false);
        assert.equal(await responsive.locator('.editor-breadcrumbs [data-index-toggle]').getAttribute('aria-expanded'), 'false');
        assert.equal(await responsive.locator('#right-panel').getAttribute('aria-hidden'), 'true');
      }
      await responsive.close();
    }
    assert.deepEqual(pageErrors, [], `Browser errors: ${pageErrors.join('; ')}`);

    console.log('Portfolio browser smoke checks passed (responsive layouts, workbench panels, command box, filters, dialogs, themes, shortcuts, focus, labels).');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
