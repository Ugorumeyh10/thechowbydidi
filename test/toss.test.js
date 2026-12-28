import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { DISHES } from '../lib/spread.js'

const PIECES = JSON.parse(readFileSync(new URL('../lib/toss.json', import.meta.url), 'utf8'))

test('toss: every dish has its pictures, and every piece lands on its plate', () => {
  for (const { id } of DISHES) {
    assert.ok(PIECES[id], id)
    const { pieces } = PIECES[id]
    for (const part of ['pieces', 'empty']) assert.ok(existsSync(new URL(`../public/media/dishes/${id}-${part}.webp`, import.meta.url)), `${id}-${part}`)
    for (const [, , , , x, y, w, h] of pieces) assert.ok(x >= 0 && y >= 0 && x + w <= 1.001 && y + h <= 1.001)
  }
})
