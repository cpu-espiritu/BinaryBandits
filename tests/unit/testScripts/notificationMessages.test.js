// src/tests/notificationMessages.test.js
import { describe, it, expect } from 'vitest'

function buildNotificationMessage(featureType, locationName, newStatus, featureDescription) {
  const statusMessages = {
    inaccessible: `The ${featureType} at ${locationName} is now inaccessible. (${featureDescription})`,
    under_repair: `The ${featureType} at ${locationName} is under repair. (${featureDescription})`,
    operational:  `The ${featureType} at ${locationName} has been restored. (${featureDescription})`,
  }
  return statusMessages[newStatus] || null
}

describe('buildNotificationMessage', () => {
  it('builds inaccessible message correctly', () => {
    const msg = buildNotificationMessage('lift', 'Main Library', 'inaccessible', 'Ground floor lift')
    expect(msg).toBe('The lift at Main Library is now inaccessible. (Ground floor lift)')
  })
  it('builds under_repair message correctly', () => {
    const msg = buildNotificationMessage('ramp', 'Sports Centre', 'under_repair', 'Main entrance ramp')
    expect(msg).toBe('The ramp at Sports Centre is under repair. (Main entrance ramp)')
  })
  it('builds operational message correctly', () => {
    const msg = buildNotificationMessage('lift', 'Main Library', 'operational', 'Ground floor lift')
    expect(msg).toBe('The lift at Main Library has been restored. (Ground floor lift)')
  })
  it('returns null for unknown status', () => {
    const msg = buildNotificationMessage('lift', 'Main Library', 'unknown', 'Ground floor lift')
    expect(msg).toBeNull()
  })
  it('includes feature description in message', () => {
    const msg = buildNotificationMessage('lift', 'Arts Building', 'inaccessible', 'Second floor lift')
    expect(msg).toContain('Second floor lift')
  })
  it('includes location name in message', () => {
    const msg = buildNotificationMessage('lift', 'Computer Science', 'inaccessible', 'Main lift')
    expect(msg).toContain('Computer Science')
  })
})