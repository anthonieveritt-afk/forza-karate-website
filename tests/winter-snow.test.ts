import { describe, expect, it } from 'vitest'
import { flakeCountForWidth, SNOW_ENABLED } from '@/components/winter/Snowfall'

describe('winter snowfall', () => {
  it('uses fewer flakes on narrow screens and scales up gently', () => {
    expect(flakeCountForWidth(360)).toBeLessThan(flakeCountForWidth(700))
    expect(flakeCountForWidth(700)).toBeLessThan(flakeCountForWidth(1000))
    expect(flakeCountForWidth(1000)).toBeLessThan(flakeCountForWidth(1440))
    expect(flakeCountForWidth(1440)).toBeLessThanOrEqual(80)
  })

  it('is switched on by default on this branch', () => {
    expect(SNOW_ENABLED).toBe(true)
  })
})
