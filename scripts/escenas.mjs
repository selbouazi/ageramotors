// Captura cada escena del recorrido 3D. Uso: node scripts/escenas.mjs <url> <carpeta> [escenas]
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from 'playwright'

const [url = 'http://localhost:5173', out = 'capturas', only, at = '0.2'] = process.argv.slice(2)
const N = 8
const pick = only ? only.split(',').map(Number) : [...Array(N + 1).keys()]
mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] })
for (const [name, width, height, mobile] of [['desk', 1440, 900, false], ['movil', 390, 844, true]]) {
  const page = await browser.newPage({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1 })
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.mouse.move(400, 300); await page.waitForTimeout(6000)
  for (const i of pick) {
    // La pista del recorrido es el primer hijo de <main> después del overlay.
    await page.evaluate(([i, N, at]) => {
      document.documentElement.style.scrollBehavior = 'auto'
      const track = document.querySelector('main > div[style*="height"]')
      const range = track.offsetHeight - innerHeight
      scrollTo(0, i < N ? (range * (i + at)) / N : range + innerHeight * 1.2)
    }, [i, N, Number(at)])
    await page.waitForTimeout(2600)
    await page.screenshot({ path: join(out, `${name}-${i}.png`) })
  }
  if (errors.length) console.log(name, 'errores:', errors.slice(0, 5))
  await page.close()
}
await browser.close()
console.log('ok')
