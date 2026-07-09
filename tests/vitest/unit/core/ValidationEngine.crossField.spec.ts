/**
 * Phase 10B: Cross-field validation rules.
 * Tests for required_if, required_unless, same, different, before, after, confirmed.
 */
import { describe, it, expect, beforeEach } from 'vitest'
import { createValidationEngine } from '../../../../src/core/ValidationEngine'

describe('ValidationEngine — cross-field rules (Phase 10B)', () => {
  let engine: ReturnType<typeof createValidationEngine>

  beforeEach(() => {
    engine = createValidationEngine()
  })

  describe('required_if', () => {
    it('passes when trigger field does not match — value not required', async () => {
      const r = await engine.validateValue('', [
        { name: 'required_if', params: ['status', 'active'] }
      ], { status: 'inactive' })
      expect(r.valid).toBe(true)
    })

    it('fails when trigger field matches and value is empty', async () => {
      const r = await engine.validateValue('', [
        { name: 'required_if', params: ['status', 'active'] }
      ], { status: 'active' })
      expect(r.valid).toBe(false)
    })

    it('passes when trigger matches AND value is provided', async () => {
      const r = await engine.validateValue('hello', [
        { name: 'required_if', params: ['status', 'active'] }
      ], { status: 'active' })
      expect(r.valid).toBe(true)
    })

    it('coerces param/field types loosely', async () => {
      const r = await engine.validateValue('', [
        { name: 'required_if', params: ['count', '5'] }
      ], { count: 5 })
      expect(r.valid).toBe(false)
    })
  })

  describe('required_unless', () => {
    it('passes when other field equals exempt value', async () => {
      const r = await engine.validateValue('', [
        { name: 'required_unless', params: ['type', 'guest'] }
      ], { type: 'guest' })
      expect(r.valid).toBe(true)
    })

    it('fails when other field differs and value empty', async () => {
      const r = await engine.validateValue('', [
        { name: 'required_unless', params: ['type', 'guest'] }
      ], { type: 'admin' })
      expect(r.valid).toBe(false)
    })
  })

  describe('same', () => {
    it('passes when values equal', async () => {
      const r = await engine.validateValue('secret', [
        { name: 'same', params: ['password'] }
      ], { password: 'secret' })
      expect(r.valid).toBe(true)
    })

    it('fails when values differ', async () => {
      const r = await engine.validateValue('different', [
        { name: 'same', params: ['password'] }
      ], { password: 'secret' })
      expect(r.valid).toBe(false)
    })

    it('passes without formData (no-op)', async () => {
      const r = await engine.validateValue('x', [
        { name: 'same', params: ['password'] }
      ])
      expect(r.valid).toBe(true)
    })
  })

  describe('different', () => {
    it('passes when values differ', async () => {
      const r = await engine.validateValue('new', [
        { name: 'different', params: ['oldPassword'] }
      ], { oldPassword: 'old' })
      expect(r.valid).toBe(true)
    })

    it('fails when values equal', async () => {
      const r = await engine.validateValue('same', [
        { name: 'different', params: ['oldPassword'] }
      ], { oldPassword: 'same' })
      expect(r.valid).toBe(false)
    })
  })

  describe('before / after', () => {
    it('before: value is earlier than other field', async () => {
      const r = await engine.validateValue('2026-01-01', [
        { name: 'before', params: ['endDate'] }
      ], { endDate: '2026-12-31' })
      expect(r.valid).toBe(true)
    })

    it('before: value is later than other field — fails', async () => {
      const r = await engine.validateValue('2026-12-31', [
        { name: 'before', params: ['endDate'] }
      ], { endDate: '2026-01-01' })
      expect(r.valid).toBe(false)
    })

    it('after: value is later than other field', async () => {
      const r = await engine.validateValue('2026-12-31', [
        { name: 'after', params: ['startDate'] }
      ], { startDate: '2026-01-01' })
      expect(r.valid).toBe(true)
    })

    it('before: literal date string param when no matching field', async () => {
      const r = await engine.validateValue('2026-01-01', [
        { name: 'before', params: ['2027-01-01'] }
      ], {})
      expect(r.valid).toBe(true)
    })

    it('after: literal date string param', async () => {
      const r = await engine.validateValue('2026-12-31', [
        { name: 'after', params: ['2026-01-01'] }
      ], {})
      expect(r.valid).toBe(true)
    })
  })

  describe('confirmed (extended)', () => {
    it('passes when other field equals via formData', async () => {
      const r = await engine.validateValue('pwd', [
        { name: 'confirmed', params: ['password'] }
      ], { password: 'pwd' })
      expect(r.valid).toBe(true)
    })

    it('fails when other field differs via formData', async () => {
      const r = await engine.validateValue('pwd', [
        { name: 'confirmed', params: ['password'] }
      ], { password: 'other' })
      expect(r.valid).toBe(false)
    })
  })

  describe('legacy rules unchanged (backward compat)', () => {
    it('required without formData still works', async () => {
      const r = await engine.validateValue('', [{ name: 'required' }])
      expect(r.valid).toBe(false)
    })

    it('email rule unchanged', async () => {
      const r = await engine.validateValue('not-email', [{ name: 'email' }])
      expect(r.valid).toBe(false)
    })

    it('min rule still receives params (no formData needed)', async () => {
      const r = await engine.validateValue(5, [{ name: 'min', params: [10] }])
      expect(r.valid).toBe(false)
    })
  })
})
