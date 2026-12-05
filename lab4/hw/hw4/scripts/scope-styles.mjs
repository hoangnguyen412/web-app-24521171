import fs from 'node:fs/promises'
import postcss from 'postcss'

// Idempotent local tooling. No imports or writes into HW1/HW2.
for (const [module, scope] of [['swipe', '.hw4-swipe'], ['appeals', '.hw4-appeals']]) {
  const path = new URL(`../src/${module}/styles.css`, import.meta.url)
  const root = postcss.parse(await fs.readFile(path, 'utf8'))
  root.walkRules(rule => {
    if (rule.parent.type === 'atrule' && /keyframes$/i.test(rule.parent.name)) return
    rule.selectors = rule.selectors.map(selector => {
      if (selector.startsWith(scope)) return selector
      if (selector === ':root' || selector === 'body') return scope
      return `${scope} ${selector}`
    })
  })
  await fs.writeFile(path, root.toString())
  console.log(`Scoped ${module} stylesheet to ${scope}`)
}
