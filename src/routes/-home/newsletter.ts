import { z } from 'zod'

const emailSchema = z.email()

export type NewsletterValidation = { ok: true; email: string } | { ok: false; error: string }

/**
 * Newsletter sign-up is out of scope (no endpoint, no domain context): this only
 * checks the format so the field can give inline feedback. It never implies success.
 */
export function validateNewsletterEmail(raw: string): NewsletterValidation {
  const email = raw.trim()
  if (email === '') return { ok: false, error: 'Informe seu e-mail.' }
  if (!emailSchema.safeParse(email).success) {
    return { ok: false, error: 'Digite um e-mail válido, como nome@exemplo.com.' }
  }
  return { ok: true, email }
}
