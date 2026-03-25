import { describe, it, expect } from 'vitest'

const typeToPreference = {
  lift:           'lift_access',
  ramp:           'ramp_access',
  wide_path:      'wide_path',
  tactile_paving: 'tactile_paving',
  automatic_door: null,
  seating:        null,
}

describe('typeToPreference mapping', () => {
  it('maps lift to lift_access', () => {
    expect(typeToPreference['lift']).toBe('lift_access')
  })
  it('maps ramp to ramp_access', () => {
    expect(typeToPreference['ramp']).toBe('ramp_access')
  })
  it('maps wide_path to wide_path', () => {
    expect(typeToPreference['wide_path']).toBe('wide_path')
  })
  it('maps tactile_paving to tactile_paving', () => {
    expect(typeToPreference['tactile_paving']).toBe('tactile_paving')
  })
  it('returns null for automatic_door (no preference column)', () => {
    expect(typeToPreference['automatic_door']).toBeNull()
  })
  it('returns null for seating (no preference column)', () => {
    expect(typeToPreference['seating']).toBeNull()
  })
  it('returns undefined for unknown feature type', () => {
    expect(typeToPreference['unknown_type']).toBeUndefined()
  })
})