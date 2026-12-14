// WCAG 2.1 contrast of the colour pairs the stylesheet actually uses, read from src/ui/app.css.

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(join(import.meta.dirname, '..', 'src', 'ui', 'app.css'), 'utf8')
const root = /:root \{([\s\S]*?)\n\}/.exec(css)![1]!
const tokens = Object.fromEntries([...root.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-f]{6});/g)].map((m) => [m[1]!, m[2]!]))

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi! + 0.05) / (lo! + 0.05)
}

const t = (name: string) => {
  const v = tokens[name]
  if (!v) throw new Error(`no token --${name}`)
  return v
}

describe('colour contrast', () => {
  const text: [string, string, string][] = [
    ['body text', t('ink'), t('canvas')],
    ['supporting text', t('ink-2'), t('canvas')],
    ['hints on the canvas', t('ink-3'), t('canvas')],
    ['hints on surfaces', t('ink-3'), t('surface')],
    ['hints on the subtle panels', t('ink-3'), t('subtle')],
    ['links and citations', t('accent-ink'), t('canvas')],
    ['citations on surfaces', t('accent-ink'), t('surface')],
    ['citations on the selected date', t('accent-ink'), t('accent-soft')],
    ['meta text on the selected date', t('ink-3'), t('accent-soft')],
    ['button text on the accent', t('on-accent'), t('accent')],
    ['highlighted law', t('ink'), t('mark')],
    ['landlord date tiles', t('canvas'), t('ink')],
    ['warnings', t('warning'), '#fbeee4'],
    ['hash matches', t('positive'), t('surface')],
    ['errors', t('negative'), t('surface')],
  ]
  for (const [what, fg, bg] of text) {
    it(`${what}: at least 4.5:1`, () => {
      expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5)
    })
  }
  it('focus outlines and the selected date border: at least 3:1 against their backgrounds', () => {
    expect(contrast(t('ink'), t('canvas'))).toBeGreaterThanOrEqual(3)
    expect(contrast(t('accent-deep'), t('accent-soft'))).toBeGreaterThanOrEqual(3)
  })
})
