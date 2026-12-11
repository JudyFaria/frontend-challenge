import { describe, expect, it } from 'vitest'
import { EthAmount } from '@/shared/kernel'
import { PRICE_STEPS, priceToStep, stepToPrice } from './price-range'

const eth = (value: string) => EthAmount.parse(value)
const bounds = { min: eth('0.02'), max: eth('12.3') }

describe('price slider steps', () => {
  it('maps the ends of the slider to the exact bounds', () => {
    expect(stepToPrice(0, bounds)).toBe('0.02')
    expect(stepToPrice(PRICE_STEPS, bounds)).toBe('12.3')
  })

  it('maps intermediate steps with decimal arithmetic only', () => {
    expect(stepToPrice(50, bounds)).toBe('6.16')
  })

  it('is monotonic', () => {
    let previous = stepToPrice(0, bounds)
    for (let step = 1; step <= PRICE_STEPS; step++) {
      const price = stepToPrice(step, bounds)
      expect(EthAmount.compare(price, previous)).toBeGreaterThanOrEqual(0)
      previous = price
    }
  })

  it('finds the step of an applied price and clamps outside values', () => {
    expect(priceToStep(eth('6.16'), bounds)).toBe(50)
    expect(priceToStep(eth('0.001'), bounds)).toBe(0)
    expect(priceToStep(eth('99'), bounds)).toBe(PRICE_STEPS)
  })

  it('collapses a degenerate range', () => {
    const flat = { min: eth('1'), max: eth('1') }
    expect(stepToPrice(37, flat)).toBe('1')
    expect(priceToStep(eth('1'), flat)).toBe(0)
  })
})
