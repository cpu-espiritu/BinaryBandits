import { describe, it, expect } from 'vitest'

// Convert status string formats into the standard values (operational, under_repair or inaccessible)
function normaliseStatus(value) {
  const normalised = String(value ?? '').trim().toLowerCase().replace(/\s+/g, '_')
  if (normalised === 'underrepair')    return 'under_repair'
  if (normalised === 'not_accessible') return 'inaccessible'
  if (normalised === 'accessible')     return 'operational'
  return normalised || 'operational'
}

describe('normaliseStatus', () => {
  // Valid inputs
  it('returns operational for operational', () => {
    expect(normaliseStatus('operational')).toBe('operational')
  })
  it('returns under_repair for under_repair', () => {
    expect(normaliseStatus('under_repair')).toBe('under_repair')
  })
  it('returns inaccessible for inaccessible', () => {
    expect(normaliseStatus('inaccessible')).toBe('inaccessible')
  })

  // Aliases
  it('handles underrepair alias', () => {
    expect(normaliseStatus('underrepair')).toBe('under_repair')
  })
  it('handles not_accessible alias', () => {
    expect(normaliseStatus('not_accessible')).toBe('inaccessible')
  })
  it('handles accessible alias', () => {
    expect(normaliseStatus('accessible')).toBe('operational')
  })

  // Edge cases
  it('returns operational for empty string', () => {
    expect(normaliseStatus('')).toBe('operational')
  })
  it('returns operational for null', () => {
    expect(normaliseStatus(null)).toBe('operational')
  })
  it('returns operational for undefined', () => {
    expect(normaliseStatus(undefined)).toBe('operational')
  })
  it('handles uppercase input', () => {
    expect(normaliseStatus('OPERATIONAL')).toBe('operational')
  })
  it('handles whitespace around value', () => {
    expect(normaliseStatus('  operational  ')).toBe('operational')
  })
  it('handles spaces within value', () => {
    expect(normaliseStatus('under repair')).toBe('under_repair')
  })
})