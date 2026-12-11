import { EthAmount, type EthDecimal } from '@/shared/kernel'

/** The slider moves in integer steps; every step is converted with EthAmount (never floats). */
export const PRICE_STEPS = 100

export type PriceBounds = { min: EthDecimal; max: EthDecimal }

export function stepToPrice(step: number, { min, max }: PriceBounds): EthDecimal {
  const clamped = Math.min(PRICE_STEPS, Math.max(0, Math.trunc(step)))
  const span = EthAmount.sub(max, min)
  return EthAmount.add(min, EthAmount.percent(span, (clamped * 10_000) / PRICE_STEPS))
}

/** Highest step whose price does not exceed `price` (clamped to the slider). */
export function priceToStep(price: EthDecimal, bounds: PriceBounds): number {
  if (EthAmount.compare(bounds.min, bounds.max) >= 0) return 0
  let found = 0
  for (let step = 0; step <= PRICE_STEPS; step++) {
    if (EthAmount.compare(stepToPrice(step, bounds), price) > 0) break
    found = step
  }
  return found
}
