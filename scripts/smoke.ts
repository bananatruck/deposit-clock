// Browser smoke test of the production build at 1440 and 390 pixels wide.
// Usage: pnpm build && pnpm smoke   (CHROMIUM_PATH may point at any Chromium or Chrome binary)
// Screenshots of every state go to .cache/smoke/.

import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { chromium, type Browser, type Page } from 'playwright-core'
import { chromiumPath, serveDist } from './serve.ts'

const outDir = join(import.meta.dirname, '..', '.cache', 'smoke')
mkdirSync(outDir, { recursive: true })
const STEP_MS = 4200

function check(cond: unknown, message: string): void {
  if (!cond) throw new Error(`smoke check failed: ${message}`)
  console.log(`ok - ${message}`)
}

function watchErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  return errors
}

async function shot(page: Page, name: string, fullPage = false): Promise<void> {
  await page.screenshot({ path: join(outDir, `${name}.png`), fullPage })
}

const pressedItem = (page: Page, scope: string) =>
  page.locator(`${scope} .plan-item[aria-pressed="true"]`).getAttribute('data-item')

async function layoutShift(page: Page): Promise<number> {
  return page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let total = 0
        new PerformanceObserver((list) => {
          for (const e of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
            if (!e.hadRecentInput) total += e.value
          }
        }).observe({ type: 'layout-shift', buffered: true })
        setTimeout(() => resolve(total), 300)
      }),
  )
}

async function scenario(browser: Browser, url: string, width: number): Promise<void> {
  const page = await browser.newPage({ viewport: { width, height: 900 } })
  const errors = watchErrors(page)
  await page.goto(url)
  // Keyboard first: the skip link comes before everything else.
  await page.locator('.hero-art .plan-item').first().waitFor()
  await page.keyboard.press('Tab')
  check(await page.locator('.skip').evaluate((el) => el === document.activeElement), `${width}px: the first Tab reaches the skip link`)
  const outline = await page.locator('.skip').evaluate((el) => getComputedStyle(el).outlineStyle)
  check(outline === 'solid', `${width}px: keyboard focus is outlined`)
  await page.keyboard.press('Shift+Tab')
  await page.locator('.hash-ok').first().waitFor()
  check(true, `${width}px: the browser recomputes the statute's SHA-256 and it matches the record`)
  check(
    (await page.locator('.window-title').innerText()).includes('Sample: Ana’s move-out (a scenario, not a real renter)'),
    `${width}px: the hero labels its data as a sample scenario`,
  )
  check((await pressedItem(page, '.hero-art')) === 'depositDue', `${width}px: the hero opens on the deposit deadline`)
  const heroDetail = page.locator('#hero-detail')
  check((await heroDetail.innerText()).includes('Saturday, June 19, 2027'), `${width}px: the hero shows June 19, 2027 for a May 29 move-out`)
  check(
    (await heroDetail.locator('mark').innerText()).includes('No later than 21 calendar days after the tenant has vacated the premises'),
    `${width}px: the hero highlights the 21-day words of (h)(1)`,
  )
  await shot(page, `hero-${width}`)

  if (width >= 900) {
    await page.waitForTimeout(STEP_MS + 600)
    check((await pressedItem(page, '.hero-art')) === 'requestBy', `${width}px: the walkthrough moves on to the next date`)
    await page.getByRole('button', { name: 'Pause the walkthrough' }).click()
    const held = await pressedItem(page, '.hero-art')
    await page.waitForTimeout(STEP_MS + 600)
    check((await pressedItem(page, '.hero-art')) === held, `${width}px: Pause the walkthrough holds the current date`)
    await shot(page, `hero-paused-${width}`)
  } else {
    check((await page.getByRole('button', { name: /walkthrough/ }).count()) === 0, `${width}px: the hero is still at phone width, with no pause control`)
    await page.waitForTimeout(STEP_MS + 600)
    check((await pressedItem(page, '.hero-art')) === 'depositDue', `${width}px: the hero does not move by itself at phone width`)
  }
  const shift = await layoutShift(page)
  check(shift < 0.05, `${width}px: cumulative layout shift without input is ${shift.toFixed(4)}`)

  await page.locator('#field-moveOut').fill('2028-02-10')
  const depositButton = page.locator('.tool .plan-item[data-item="depositDue"]')
  await depositButton.focus()
  await page.keyboard.press('Enter')
  const detail = page.locator('#tool-detail')
  check((await detail.innerText()).includes('Thursday, March 2, 2028'), `${width}px: a February 10, 2028 move-out gives March 2, 2028 (leap year)`)
  check((await page.locator('.tool .sample-banner').innerText()).includes('Sample values in 12 fields.'), `${width}px: the banner counts the sample values still in use`)
  await detail.scrollIntoViewIfNeeded()
  await shot(page, `tool-${width}`)

  // The sentence opens in the full section, and focus comes back.
  const show = detail.getByRole('button', { name: 'Show in the full section' }).first()
  await show.focus()
  await page.keyboard.press('Enter')
  const dialog = page.locator('dialog.statute[open]')
  await dialog.waitFor()
  const mark = dialog.locator('mark')
  check((await mark.innerText()).startsWith('No later than 21 calendar days'), `${width}px: the full section opens with the (h)(1) sentence highlighted`)
  check(await mark.evaluate((el) => el === document.activeElement), `${width}px: focus moves to the highlighted sentence`)
  check(await mark.isVisible(), `${width}px: the highlighted sentence is scrolled into view`)
  await shot(page, `statute-${width}`)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(100)
  check((await page.locator('dialog.statute[open]').count()) === 0, `${width}px: Escape closes the full section`)
  check(await show.evaluate((el) => el === document.activeElement), `${width}px: focus returns to the button that opened it`)

  // Deductions over $125 switch the receipts rule.
  await page.locator('#field-deductions').fill('300')
  check((await page.locator('.rule-card').first().innerText()).includes('$300.00 is more than $125.'), `${width}px: $300 of deductions shows the (h)(2) documents rule`)

  // The letter, and printing it alone.
  await page.getByRole('button', { name: 'Clear the sample' }).click()
  const letter = page.locator('#letter-text')
  check((await letter.inputValue()).includes('[Your name]'), `${width}px: a cleared form leaves placeholders in the letter template`)
  await page.locator('#letter-tenantName').fill('Sam Example')
  check((await letter.inputValue()).startsWith('Sam Example'), `${width}px: the letter fills in from the fields`)
  await letter.scrollIntoViewIfNeeded()
  await shot(page, `letter-${width}`)
  await page.emulateMedia({ media: 'print' })
  check(await page.locator('.print-letter').isVisible(), `${width}px: print shows the letter`)
  check(!(await page.locator('.hero').isVisible()) && !(await page.locator('.site-header').isVisible()), `${width}px: print hides the rest of the page`)
  await page.emulateMedia({ media: 'screen' })

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  check(overflow <= 0, `${width}px: no horizontal scrolling`)
  await page.goto(url)
  await page.locator('.hash-ok').first().waitFor()
  await shot(page, `page-${width}`, true)
  check(errors.length === 0, `${width}px: no page errors (${errors.join(' | ')})`)
  await page.close()
}

async function reducedMotion(browser: Browser, url: string): Promise<void> {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  const errors = watchErrors(page)
  await page.goto(url)
  check((await page.getByRole('button', { name: /walkthrough/ }).count()) === 0, 'reduced motion: no walkthrough control')
  await page.waitForTimeout(STEP_MS + 600)
  check((await pressedItem(page, '.hero-art')) === 'depositDue', 'reduced motion: the hero is a still on the deposit deadline')
  await shot(page, 'hero-reduced-1440')
  check(errors.length === 0, `reduced motion: no page errors (${errors.join(' | ')})`)
  await page.close()
}

const { url, server } = await serveDist()
const browser = await chromium.launch({ executablePath: chromiumPath() })
try {
  for (const width of [1440, 390]) await scenario(browser, url, width)
  await reducedMotion(browser, url)
  console.log(`screenshots in ${outDir}`)
} finally {
  await browser.close()
  server.close()
}
