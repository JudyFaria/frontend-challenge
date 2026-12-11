import { describe, expect, it } from 'vitest'
import { validateNewsletterEmail } from './newsletter'

describe('validateNewsletterEmail', () => {
  it('accepts a well-formed address', () => {
    expect(validateNewsletterEmail('ana@example.com')).toEqual({
      ok: true,
      email: 'ana@example.com',
    })
  })

  it('trims surrounding spaces before validating', () => {
    expect(validateNewsletterEmail('  ana@example.com  ')).toEqual({
      ok: true,
      email: 'ana@example.com',
    })
  })

  it('rejects an empty value with a specific message', () => {
    expect(validateNewsletterEmail('   ')).toEqual({ ok: false, error: 'Informe seu e-mail.' })
  })

  it.each(['ana', 'ana@', '@example.com', 'ana@example', 'ana example@x.com'])(
    'rejects "%s" as malformed',
    (value) => {
      expect(validateNewsletterEmail(value)).toEqual({
        ok: false,
        error: 'Digite um e-mail válido, como nome@exemplo.com.',
      })
    },
  )
})
