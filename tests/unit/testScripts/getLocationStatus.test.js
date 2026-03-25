import { describe, it, expect } from 'vitest'

function getLocationStatus(features) {
  if (!features.length) return 'operational'
  const statuses = features.map(f => {
    const n = String(f.status ?? '').trim().toLowerCase().replace(/\s+/g, '_')
    if (n === 'underrepair')    return 'under_repair'
    if (n === 'not_accessible') return 'inaccessible'
    if (n === 'accessible')     return 'operational'
    return n || 'operational'
  })
  if (statuses.includes('inaccessible')) return 'inaccessible'
  if (statuses.includes('under_repair')) return 'under_repair'
  return 'operational'
}

describe('getLocationStatus', () => {
  // Empty
  it('returns operational when no features', () => {
    expect(getLocationStatus([])).toBe('operational')
  })

  // All operational
  it('returns operational when all features operational', () => {
    const features = [
      { status: 'operational' },
      { status: 'operational' }
    ]
    expect(getLocationStatus(features)).toBe('operational')
  })

  // Single features
  it('returns under_repair for single under_repair feature', () => {
    expect(getLocationStatus([{ status: 'under_repair' }])).toBe('under_repair')
  })
  it('returns inaccessible for single inaccessible feature', () => {
    expect(getLocationStatus([{ status: 'inaccessible' }])).toBe('inaccessible')
  })

  // Priority — inaccessible beats under_repair
  it('inaccessible takes priority over under_repair', () => {
    const features = [
      { status: 'under_repair' },
      { status: 'inaccessible' }
    ]
    expect(getLocationStatus(features)).toBe('inaccessible')
  })
  it('inaccessible takes priority over operational', () => {
    const features = [
      { status: 'operational' },
      { status: 'inaccessible' }
    ]
    expect(getLocationStatus(features)).toBe('inaccessible')
  })
  it('under_repair takes priority over operational', () => {
    const features = [
      { status: 'operational' },
      { status: 'under_repair' }
    ]
    expect(getLocationStatus(features)).toBe('under_repair')
  })

  // Mixed
  it('returns inaccessible with all three statuses present', () => {
    const features = [
      { status: 'operational' },
      { status: 'under_repair' },
      { status: 'inaccessible' }
    ]
    expect(getLocationStatus(features)).toBe('inaccessible')
  })

  // Edge cases
  it('handles null status in feature', () => {
    expect(getLocationStatus([{ status: null }])).toBe('operational')
  })
})