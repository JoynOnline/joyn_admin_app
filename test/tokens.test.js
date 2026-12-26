// The design tokens, fonts and the sign-in/hero building blocks must exist in styles.css and index.html.
import { it, expect } from 'vitest'
import { readFileSync } from 'node:fs'

const css = readFileSync('src/styles.css', 'utf8').toLowerCase()
const html = readFileSync('index.html', 'utf8')
const TOKENS = { deep: '0A0A0B', deep2: '18181B', ink: '111113', brass: 'B08D57', brassDark: '8A6A38', brassSoft: 'F5EEE1', page: 'F5F5F4', line: 'E6E5E2',
  green: '1F7A4D', greenBg: 'E3F3EA', amber: '8A5A00', amberBg: 'FBF0D9', red: 'A32D2D', redBg: 'FBE7E7' }

it('defines every colour token', () => {
  for (const [name, hex] of Object.entries(TOKENS)) expect(css.includes('#' + hex.toLowerCase()), `${name} #${hex}`).toBe(true)
})
it('loads Plus Jakarta Sans and Fraunces', () => {
  expect(css.includes("'plus jakarta sans'")).toBe(true)
  expect(css.includes("'fraunces'")).toBe(true)
  expect(html.includes('Plus+Jakarta+Sans')).toBe(true)
  expect(html.includes('Fraunces')).toBe(true)
})
it('keeps the key premium surfaces', () => {
  for (const c of ['.hero', '.side', '.auth-art', '.meter', '.toast']) expect(css.includes(c), c).toBe(true)
})
it('respects reduced motion', () => { expect(css.includes('prefers-reduced-motion')).toBe(true) })
