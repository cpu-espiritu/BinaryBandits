// src/tests/formValidation.test.js
import { describe, it, expect } from 'vitest'

// Simulates the validation your report form does
function isValidReport(description, featureId) {
  if (!description || description.trim().length === 0) return false
  if (!featureId) return false
  return true
}

// Simulates login form validation
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function isValidPassword(password) {
  return typeof password === 'string' && password.length >= 6
}

describe('isValidReport', () => {
  it('returns true for valid description and feature', () => {
    expect(isValidReport('Lift not working', 'feature-123')).toBe(true)
  })
  it('returns false for empty description', () => {
    expect(isValidReport('', 'feature-123')).toBe(false)
  })
  it('returns false for whitespace only description', () => {
    expect(isValidReport('   ', 'feature-123')).toBe(false)
  })
  it('returns false for null description', () => {
    expect(isValidReport(null, 'feature-123')).toBe(false)
  })
  it('returns false for missing feature id', () => {
    expect(isValidReport('Lift not working', null)).toBe(false)
  })
  it('returns false for both missing', () => {
    expect(isValidReport('', null)).toBe(false)
  })
})

describe('isValidEmail', () => {
  it('returns true for valid email', () => {
    expect(isValidEmail('user@test.com')).toBe(true)
  })
  it('returns true for university email', () => {
    expect(isValidEmail('user@university.ac.uk')).toBe(true)
  })
  it('returns false for missing @', () => {
    expect(isValidEmail('usertest.com')).toBe(false)
  })
  it('returns false for missing domain', () => {
    expect(isValidEmail('user@')).toBe(false)
  })
  it('returns false for empty string', () => {
    expect(isValidEmail('')).toBe(false)
  })
})

describe('isValidPassword', () => {
  it('returns true for password of 6 characters', () => {
    expect(isValidPassword('abc123')).toBe(true)
  })
  it('returns true for long password', () => {
    expect(isValidPassword('averylongpassword123')).toBe(true)
  })
  it('returns false for password under 6 characters', () => {
    expect(isValidPassword('abc')).toBe(false)
  })
  it('returns false for empty string', () => {
    expect(isValidPassword('')).toBe(false)
  })
  it('returns false for null', () => {
    expect(isValidPassword(null)).toBe(false)
  })
})