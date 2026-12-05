// @vitest-environment node
import fs from 'node:fs/promises'
import postcss from 'postcss'
import { expect, it } from 'vitest'

it('scopes both imported stylesheets so body/main/footer selectors cannot bleed across routes', async () => {
  for (const [module, scope] of [['swipe', '.hw4-swipe'], ['appeals', '.hw4-appeals']]) {
    const css = postcss.parse(await fs.readFile(new URL(`./${module}/styles.css`, import.meta.url), 'utf8'))
    const selectors = []
    css.walkRules(rule => selectors.push(...rule.selectors))
    expect(selectors.length).toBeGreaterThan(100)
    expect(selectors.every(selector => selector.startsWith(scope))).toBe(true)
  }
})
