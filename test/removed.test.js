// Plans, coupons, subscriptions and the payments that came with them are gone. This keeps them from creeping back.
import { it, expect } from 'vitest'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]))
const files = walk('src')
const WORDS = /\b(coupons?|subscriptions?|plans?|premium|billing|refunds?|google play|extend plan|change plan)\b/i

it('has no page files for the removed screens', () => {
  for (const f of ['Plans', 'Subscriptions', 'Payments', 'Team']) expect(existsSync(`src/pages/${f}.jsx`), f).toBe(false)
})
it('never mentions plans, coupons, subscriptions or premium in the source', () => {
  const hits = files.filter((f) => WORDS.test(readFileSync(f, 'utf8')))
  expect(hits).toEqual([])
})
it('is for the super admin only: no roles and no personal names', () => {
  expect(files.filter((f) => /FINANCE|MARKETING|SUPPORT|SUPER_ADMIN|ROLE_LABEL|\broles\b/.test(readFileSync(f, 'utf8')))).toEqual([])
  expect(files.filter((f) => /piyush|neha|riya|amit/i.test(readFileSync(f, 'utf8')))).toEqual([])
})
