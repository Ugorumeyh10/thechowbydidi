import test from 'node:test'
import assert from 'node:assert/strict'
import * as S from '../lib/security.js'
import { requireAdmin } from '../lib/adminAuth.js'

const call = (headers = {}, query = {}, ip = '1.1.1.1') => {
  const out = {}
  const res = { status(c) { out.code = c; return this }, json() { return this } }
  out.ok = requireAdmin({ headers: { 'x-forwarded-for': ip, ...headers }, query }, res)
  return out
}

test('admin: token works in the header only', () => {
  process.env.ADMIN_TOKEN = 'unit-test-token'
  assert.equal(call({ authorization: 'Bearer unit-test-token' }).ok, true)
  assert.equal(call({}, { token: 'unit-test-token' }).code, 401)
  assert.equal(call({ authorization: 'Bearer nope' }).code, 401)
})
test('admin: repeated wrong guesses are blocked', () => {
  for (let i = 0; i < 10; i++) call({ authorization: 'Bearer x' }, {}, '2.2.2.2')
  assert.equal(call({ authorization: 'Bearer x' }, {}, '2.2.2.2').code, 429)
  assert.equal(call({ authorization: 'Bearer unit-test-token' }, {}, '3.3.3.3').ok, true)
})
test('emails: markup is escaped and links never reach the greeting', () => {
  assert.equal(S.escapeHtml('<a href="x">'), '&lt;a href=&quot;x&quot;&gt;')
  assert.equal(S.greetingName('Win now http://bad.example'), 'there')
  assert.equal(S.greetingName('visit bad.example'), 'there')
  assert.equal(S.greetingName('Dr. Ada Obi'), 'Dr. Ada Obi')
})
test('input: header injection and bad emails are rejected', () => {
  assert.equal(S.cleanLine('a\r\nBcc: x@y.z'), 'a Bcc: x@y.z')
  assert.equal(S.cleanEmail('a@b.co,c@d.co'), '')
  assert.equal(S.cleanEmail(' ada@example.com '), 'ada@example.com')
  assert.equal(S.cleanLine({ a: 1 }), '')
})
test('uploads: real content and size decide, not the name', () => {
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 1, 2, 3, 4]).toString('base64')
  assert.equal(S.checkUpload(png, ['image/png']).type, 'image/png')
  assert.equal(S.checkUpload(Buffer.from('<script>x</script>').toString('base64'), ['image/png']).status, 400)
  assert.equal(S.checkUpload(Buffer.alloc(S.MAX_FILE_BYTES + 9, 0xff).toString('base64'), ['image/jpeg']).status, 413)
  assert.equal(S.safeFileName('../../a"b.exe', 'image/png'), '-a-b.png')
})
test('csv: formulas are neutralised, phone numbers are kept', () => {
  assert.equal(S.csvCell('=HYPERLINK("x")'), `"'=HYPERLINK(""x"")"`)
  assert.equal(S.csvCell('+234 800 000 0000'), '+234 800 000 0000')
})
test('spam: fictional numbers and instant forms are stopped, real ones pass', () => {
  for (const p of ['+12015550123', '201-555-0199', '12345', '0000000000']) assert.equal(S.badPhone(p), true, p)
  for (const p of ['+234 803 555 0123', '08035550123', '8035550123', '+44 7911 123456', '+1 212 736 5000']) assert.equal(S.badPhone(p), false, p)
  assert.equal(S.filledTooFast(900), true)
  assert.equal(S.filledTooFast(undefined), true)
  assert.equal(S.filledTooFast(9000), false)
})
test('database: certificate checks are always strict', () => {
  assert.equal(S.strictSsl('postgres://u:p@h/db?sslmode=require&x=1'), 'postgres://u:p@h/db?sslmode=verify-full&x=1')
  assert.equal(S.strictSsl('postgres://u:p@h/db?a=1&sslmode=prefer'), 'postgres://u:p@h/db?a=1&sslmode=verify-full')
  assert.equal(S.strictSsl('postgres://u:p@localhost/db'), 'postgres://u:p@localhost/db')
})
