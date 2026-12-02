import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright-core';
import { routes, zones } from '../src/content.mjs';
import { basePath } from './base-path.mjs';

const output = process.env.FORGE_SCREENSHOT_DIR || 'test-results';
const base = 'http://127.0.0.1:4175' + basePath.slice(0, -1);
const server = spawn('node', ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4175', '--strictPort'], { stdio: 'inherit' });
let browser;
let checks = 0;

async function run(name, test) {
  await test();
  checks++;
  console.log('PASS ' + name);
}

async function open(page, path) {
  const response = await page.goto(base + path);
  assert.equal(response?.status(), 200, path);
  await page.locator('main h1').waitFor();
}

try {
  for (let attempt = 0; ; attempt++) {
    if (server.exitCode !== null) throw new Error('Preview server exited');
    try {
      if ((await fetch(base + '/')).ok) break;
    } catch { /* startup in progress */ }
    if (attempt >= 35) throw new Error('Preview server did not start');
    await delay(100);
  }
  await mkdir(output, { recursive: true });
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--enable-webgl', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const errors = [];
  function watch(page) {
    page.on('pageerror', error => errors.push(page.url() + ' ' + error.message));
    page.on('response', response => { if (response.status() >= 400) errors.push(response.status() + ' ' + response.url()); });
    return page;
  }
  const page = watch(await desktop.newPage());
  const phone = watch(await mobile.newPage());

  for (const [label, target] of [['desktop', page], ['mobile', phone]]) {
    for (const path of Object.keys(routes)) {
      await run(label + ' route ' + path, async () => {
        await open(target, path);
        assert.equal(await target.locator('main h1').count(), 1);
        assert.ok(await target.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'horizontal overflow at ' + path);
        if (path !== '/') assert.equal(await target.title(), routes[path][0] + ' | FORGE');
        assert.ok(await target.getByRole('link', { name: 'Design by PAVANP' }).count());
      });
    }
  }

  await run('campaign photography, scroll animation and desktop capture', async () => {
    await open(page, '/');
    await page.evaluate(() => document.fonts.ready);
    assert.ok(await page.locator('.hero-image').evaluate(img => img.complete && img.naturalWidth > 0));
    await page.screenshot({ path: join(output, 'forge-desktop.png') });
    await page.locator('.feature-photo').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.feature-photo')).clipPath !== 'none');
    await page.locator('.feature-photo').getByRole('heading').waitFor();
  });

  await run('mobile campaign capture and keyboard-operable navigation', async () => {
    await open(phone, '/');
    await phone.evaluate(() => document.fonts.ready);
    assert.match(await phone.locator('.hero-image').evaluate(img => img.currentSrc), /hero-mobile/);
    await phone.screenshot({ path: join(output, 'forge-mobile.png') });
    await phone.getByRole('button', { name: 'Open menu' }).click();
    await phone.getByRole('navigation', { name: 'Main navigation' }).getByText('Training planner').waitFor();
    await phone.getByRole('button', { name: 'Close menu' }).focus();
    await phone.keyboard.press('Tab');
    assert.equal(await phone.evaluate(() => document.activeElement.textContent), 'Training');
    await phone.keyboard.press('Escape');
    assert.equal(await phone.getByRole('button', { name: 'Open menu' }).getAttribute('aria-expanded'), 'false');
    assert.equal(await phone.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Open menu');
    assert.equal(await phone.locator('.feature-photo').evaluate(node => getComputedStyle(node).clipPath), 'none');
  });

  await run('3D barbell, plate, drag, keyboard rotation and scroll', async () => {
    await open(page, '/');
    await page.getByRole('button', { name: 'Explore in 3D' }).click();
    await page.locator('.equipment-stage.ready canvas').waitFor();
    const sound = page.getByRole('button', { name: 'Studio sound' });
    assert.equal(await sound.getAttribute('aria-pressed'), 'false');
    await sound.click();
    await sound.and(page.locator('[aria-pressed="true"]')).waitFor();
    await sound.click();
    await page.getByRole('button', { name: 'Plate', exact: true }).click();
    assert.equal(await page.getByRole('button', { name: 'Plate', exact: true }).getAttribute('aria-pressed'), 'true');
    await page.getByRole('button', { name: 'Rotate equipment left' }).press('Enter');
    const canvas = await page.locator('.equipment-canvas canvas').boundingBox();
    await page.mouse.move(canvas.x + canvas.width * .72, canvas.y + canvas.height * .5);
    await page.mouse.down();
    await page.mouse.move(canvas.x + canvas.width * .84, canvas.y + canvas.height * .52, { steps: 5 });
    await page.mouse.up();
    await page.mouse.wheel(0, 165);
    await page.waitForFunction(() => scrollY > 100);
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await page.getByRole('button', { name: 'Barbell', exact: true }).click();
    await page.screenshot({ path: join(output, 'forge-equipment-studio.png') });
    await page.getByRole('button', { name: 'Back to campaign' }).click();
    assert.equal(await page.locator('canvas').count(), 0);
  });

  await run('mobile 3D studio at reduced motion', async () => {
    await open(phone, '/');
    await phone.getByRole('button', { name: 'Explore in 3D' }).click();
    await phone.locator('.equipment-stage.ready canvas').waitFor();
    await phone.getByRole('button', { name: 'Plate', exact: true }).click();
    await phone.getByRole('button', { name: 'Rotate equipment right' }).click();
    await phone.screenshot({ path: join(output, 'forge-equipment-mobile.png') });
    await phone.getByRole('button', { name: 'Back to campaign' }).click();
    assert.equal(await phone.locator('canvas').count(), 0);
  });

  await run('WebGL-disabled fallback', async () => {
    const blocked = await desktop.newPage();
    await blocked.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...other) {
        return type.startsWith('webgl') ? null : get.call(this, type, ...other);
      };
    });
    await open(blocked, '/');
    await blocked.getByRole('button', { name: 'Explore in 3D' }).click();
    await blocked.getByText('3D is unavailable on this device.', { exact: false }).waitFor();
    assert.ok(await blocked.locator('.hero-picture').isVisible());
    assert.equal(await blocked.locator('canvas').count(), 0);
    await blocked.close();
  });

  await run('all five facility zones and equipment hotspots', async () => {
    await open(page, '/facilities');
    for (const zone of zones) {
      await page.getByRole('button', { name: new RegExp(zone.name, 'i') }).click();
      await page.getByRole('heading', { name: zone.name + '.' }).waitFor();
      assert.ok(await page.locator('.zone-visual img').evaluate(async img => {
        await img.decode();
        return img.naturalWidth > 0;
      }));
      for (const [name, , , description] of zone.hotspots) {
        await page.getByRole('button', { name, exact: true }).click();
        await page.getByText(description, { exact: true }).waitFor();
      }
    }
    await open(page, '/facilities?zone=functional');
    await page.getByRole('heading', { name: 'Functional arena.' }).waitFor();
    await page.screenshot({ path: join(output, 'forge-facilities.png') });
  });

  await run('membership quote and simulated registration', async () => {
    await open(page, '/memberships');
    await page.getByRole('radio', { name: /essential/i }).check();
    await page.getByLabel('Training frequency').selectOption('flex');
    await page.getByLabel('Membership duration').selectOption('half-year');
    await page.getByRole('checkbox', { name: /group classes/i }).check();
    assert.equal((await page.locator('output').textContent()).trim(), '$27.05');
    await page.getByRole('radio', { name: /All Access/i }).check();
    assert.ok(await page.getByRole('checkbox', { name: /group classes/i }).isDisabled());
    await page.getByRole('button', { name: 'Preview registration' }).click();
    await page.getByRole('button', { name: 'Complete demo registration' }).click();
    await page.getByText('No membership or payment was created.', { exact: false }).waitFor();
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('dialog[open]').count(), 0);
  });

  await run('mobile planner validation and exercise guidance', async () => {
    await open(phone, '/planner');
    await phone.getByRole('checkbox', { name: 'Mon' }).uncheck();
    await phone.getByRole('checkbox', { name: 'Thu' }).uncheck();
    await phone.getByRole('button', { name: 'Generate training plan' }).click();
    await phone.getByRole('alert').waitFor();
    await phone.getByRole('checkbox', { name: 'Tue' }).check();
    await phone.getByRole('checkbox', { name: 'barbell' }).check();
    await phone.getByRole('button', { name: 'Generate training plan' }).click();
    await phone.getByText('Barbell squat', { exact: true }).click();
    await phone.getByText('Use rack safeties', { exact: false }).waitFor();
    await phone.screenshot({ path: join(output, 'forge-planner-mobile.png'), fullPage: true });
  });

  await run('timetable filtering, week navigation, full class and booking', async () => {
    await open(page, '/timetable');
    const week = await page.locator('.week-control strong').textContent();
    await page.getByRole('button', { name: 'Next week' }).click();
    assert.notEqual(await page.locator('.week-control strong').textContent(), week);
    await page.getByRole('button', { name: 'Previous week' }).click();
    assert.equal(await page.locator('.week-control strong').textContent(), week);
    await page.getByLabel('Filter by class').selectOption('strength');
    assert.equal(await page.getByRole('button', { name: /Engine Room/ }).count(), 0);
    await page.getByRole('button', { name: /Sample full/ }).click();
    assert.equal(await page.getByRole('button', { name: 'Continue to demo booking' }).count(), 0);
    await page.getByRole('button', { name: 'Close dialog' }).click();
    await page.getByRole('button', { name: /7 sample spots/ }).click();
    await page.getByRole('link', { name: 'View trainer profile' }).waitFor();
    await page.getByRole('button', { name: 'Continue to demo booking' }).click();
    await page.getByLabel('Demo places').selectOption('2');
    await page.getByRole('button', { name: 'Confirm demo booking' }).click();
    await page.getByText('Demo complete for 2 places', { exact: false }).waitFor();
  });

  await run('free trial, FAQ and PAVANP contact link', async () => {
    await open(phone, '/free-trial');
    await phone.getByRole('radio', { name: /try a group session/i }).check();
    await phone.getByRole('button', { name: 'Preview my free trial' }).click();
    await phone.getByText('You selected try a group session.', { exact: false }).waitFor();
    await open(phone, '/faq');
    await phone.getByText('Will a class booking reserve a place?', { exact: true }).click();
    await phone.getByText('does not contact a gym', { exact: false }).waitFor();
    await open(phone, '/contact');
    assert.equal(await phone.getByRole('link', { name: 'Visit PAVANP' }).getAttribute('href'), 'https://pavanp.me');
  });

  await run('production HTML contains pre-rendered content and route metadata', async () => {
    const response = await fetch(base + '/facilities');
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.match(html, /<title>Facilities \| FORGE<\/title>/);
    assert.match(html, /<h1[^>]*>THE FORGE/);
    assert.match(html, /Strength floor/);
  });

  await run('no horizontal overflow across routes at 320 pixels', async () => {
    await phone.setViewportSize({ width: 320, height: 640 });
    for (const path of Object.keys(routes)) {
      await open(phone, path);
      assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'horizontal overflow at ' + path);
    }
  });

  assert.deepEqual(errors, [], 'Browser errors or missing assets');
  console.log(checks + ' browser checks passed');
} finally {
  await browser?.close();
  server.kill();
}
