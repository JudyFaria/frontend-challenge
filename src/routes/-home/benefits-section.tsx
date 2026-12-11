import { useId, useState } from 'react'
import { useAnnounce } from '@/shared/a11y'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { validateNewsletterEmail } from './newsletter'
import { Reveal } from './reveal'

const BENEFITS = [
  {
    icon: 'W',
    title: 'Segurança da carteira',
    text: 'Proteja sua carteira e colecione arte digital verificada com confiança.',
  },
  {
    icon: 'C',
    title: 'Criadores em destaque',
    text: 'Conheça artistas, estúdios e comunidades que moldam a cultura digital na rede.',
  },
  {
    icon: 'D',
    title: 'Alertas de lançamentos',
    text: 'Receba calendários de cunhagem, novidades, listas de acesso e análises do mercado.',
  },
] as const

const UNAVAILABLE = 'A inscrição na newsletter ainda não está disponível.'

export function BenefitsSection() {
  return (
    <Reveal>
      <section
        aria-label="Benefícios e newsletter"
        className="grid divide-y divide-primary rounded-xl bg-card shadow-card md:grid-cols-4 md:divide-x md:divide-y-0"
      >
        {BENEFITS.map((benefit) => (
          <div key={benefit.title} className="flex flex-col gap-3 p-6">
            <span
              aria-hidden="true"
              className="flex size-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground"
            >
              {benefit.icon}
            </span>
            <h3 className="text-base font-bold text-accent-text">{benefit.title}</h3>
            <p className="text-sm text-muted-foreground">{benefit.text}</p>
          </div>
        ))}
        <NewsletterForm />
      </section>
    </Reveal>
  )
}

function NewsletterForm() {
  const announce = useAnnounce()
  const inputId = useId()
  const messageId = useId()
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const submit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    const result = validateNewsletterEmail(value)
    if (!result.ok) {
      setError(result.error)
      setNotice(null)
      return
    }
    // No endpoint and no domain context: never report success, and send nothing.
    setError(null)
    setNotice(UNAVAILABLE)
    announce(UNAVAILABLE)
  }

  const message = error ?? notice

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-3 p-6">
      <h3 className="text-base font-bold text-accent-text">Antecipe-se ao próximo lançamento</h3>
      <Label htmlFor={inputId} className="sr-only">
        E-mail
      </Label>
      <Input
        id={inputId}
        type="email"
        autoComplete="email"
        placeholder="digite seu e-mail…"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
      />
      <Button type="submit" className="self-start">
        Enviar
      </Button>
      {message && (
        <p
          id={messageId}
          data-testid="newsletter-message"
          className={error ? 'text-sm text-destructive' : 'text-sm text-muted-foreground'}
        >
          {message}
        </p>
      )}
    </form>
  )
}
