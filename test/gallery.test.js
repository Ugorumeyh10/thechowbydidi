import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { GALLERY } from '../lib/content.js'

const file = (src) => new URL(`../public${src}`, import.meta.url)

test('gallery: every file exists and nothing appears twice', () => {
  const seen = new Set()
  for (const g of GALLERY) {
    assert.ok(existsSync(file(g.src)), g.src)
    for (const key of [g.src, g.post, createHash('sha256').update(readFileSync(file(g.src))).digest('hex')].filter(Boolean)) {
      assert.ok(!seen.has(key), `${g.src} is a duplicate`)
      seen.add(key)
    }
  }
})
