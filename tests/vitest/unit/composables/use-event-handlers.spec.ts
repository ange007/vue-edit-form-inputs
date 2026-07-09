/**
 * Unit tests for useEventHandlers composable
 *
 * Critical tests:
 * - debouncedEmitUpdateFactory: stale closure prevention
 * - onInput: data update + deduplication
 * - onInputBase: structure data merging
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { useEventHandlers } from '../../../../src/components/composables/useEventHandlers'

describe('useEventHandlers', () => {
  let handlers: ReturnType<typeof useEventHandlers>

  beforeEach(() => {
    vi.useFakeTimers()
    handlers = useEventHandlers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  // ==========================================================================
  // debouncedEmitUpdateFactory - Stale closure fix
  // ==========================================================================

  describe('debouncedEmitUpdateFactory', () => {
    it('should emit the latest data, not stale data from first call', () => {
      const emit = vi.fn()
      const options = { debounceWait: 100 }
      const factory = handlers.debouncedEmitUpdateFactory(emit, options)

      // First call with data A
      factory({ name: 'A' }, false, false)

      // Second call with data B (before debounce fires)
      factory({ name: 'B' }, false, false)

      // Third call with data C
      factory({ name: 'C' }, false, false)

      // Fast-forward debounce timer
      vi.advanceTimersByTime(150)

      // Should have emitted data C (the latest), not A (stale)
      expect(emit).toHaveBeenCalledTimes(4) // 4 events per emit cycle
      const lastModelValueCall = emit.mock.calls.find(
        call => call[0] === 'update:modelValue'
      )
      expect(lastModelValueCall).toBeDefined()
      expect(lastModelValueCall![1]).toEqual({ name: 'C' })
    })

    it('should not emit when isEmitting is true', () => {
      const emit = vi.fn()
      const factory = handlers.debouncedEmitUpdateFactory(emit, { debounceWait: 50 })

      factory({ name: 'test' }, true, false) // isEmitting = true
      vi.advanceTimersByTime(100)

      expect(emit).not.toHaveBeenCalled()
    })

    it('should not emit when isReadingInputs is true', () => {
      const emit = vi.fn()
      const factory = handlers.debouncedEmitUpdateFactory(emit, { debounceWait: 50 })

      factory({ name: 'test' }, false, true) // isReadingInputs = true
      vi.advanceTimersByTime(100)

      expect(emit).not.toHaveBeenCalled()
    })

    it('should use latest flags, not stale flags', () => {
      const emit = vi.fn()
      const factory = handlers.debouncedEmitUpdateFactory(emit, { debounceWait: 50 })

      // First call: flags allow emit
      factory({ name: 'A' }, false, false)

      // Second call: flags block emit (latest state)
      factory({ name: 'B' }, true, false)

      vi.advanceTimersByTime(100)

      // Should NOT emit because the latest isEmitting=true
      expect(emit).not.toHaveBeenCalled()
    })

    it('should default debounce wait to 150ms when not specified', () => {
      const emit = vi.fn()
      const factory = handlers.debouncedEmitUpdateFactory(emit, {})

      factory({ name: 'test' }, false, false)

      vi.advanceTimersByTime(100)
      expect(emit).not.toHaveBeenCalled() // Not yet

      vi.advanceTimersByTime(60) // Total 160ms
      expect(emit).toHaveBeenCalled()
    })

    it('should emit all 4 event types', () => {
      const emit = vi.fn()
      const factory = handlers.debouncedEmitUpdateFactory(emit, { debounceWait: 50 })

      factory({ x: 1 }, false, false)
      vi.advanceTimersByTime(100)

      const eventNames = emit.mock.calls.map(c => c[0])
      expect(eventNames).toContain('update:modelValue')
      expect(eventNames).toContain('update:value')
      expect(eventNames).toContain('update:data')
      expect(eventNames).toContain('input')
    })
  })

  // ==========================================================================
  // onInput
  // ==========================================================================

  describe('onInput', () => {
    it('should update data for a simple key', () => {
      const setCurrentData = vi.fn()
      const debouncedEmit = vi.fn()
      const setErrors = vi.fn()
      const validateInput = vi.fn().mockResolvedValue(undefined)

      const input = { getKey: () => 'name' }
      const currentData = { name: 'Old' }

      handlers.onInput(
        'New',
        input,
        0,
        (inp: any, idx: number) => inp.getKey(),
        currentData,
        { isFlatten: true },
        {},
        validateInput,
        debouncedEmit,
        setCurrentData,
        setErrors
      )

      expect(setCurrentData).toHaveBeenCalled()
      const newData = setCurrentData.mock.calls[0][0]
      expect(newData.name).toBe('New')
    })

    it('should skip update if data did not change', () => {
      const setCurrentData = vi.fn()
      const debouncedEmit = vi.fn()
      const setErrors = vi.fn()
      const validateInput = vi.fn().mockResolvedValue(undefined)

      const input = { getKey: () => 'name' }
      const currentData = { name: 'Same' }

      handlers.onInput(
        'Same',
        input,
        0,
        (inp: any, idx: number) => inp.getKey(),
        currentData,
        { isFlatten: true },
        {},
        validateInput,
        debouncedEmit,
        setCurrentData,
        setErrors
      )

      expect(setCurrentData).not.toHaveBeenCalled()
      expect(debouncedEmit).not.toHaveBeenCalled()
    })

    it('should normalize DOM event values', () => {
      const setCurrentData = vi.fn()
      const debouncedEmit = vi.fn()
      const setErrors = vi.fn()
      const validateInput = vi.fn().mockResolvedValue(undefined)

      const input = { getKey: () => 'field' }
      const domEvent = { target: { value: 'from_event' } }

      handlers.onInput(
        domEvent,
        input,
        0,
        (inp: any) => inp.getKey(),
        { field: '' },
        { isFlatten: true },
        {},
        validateInput,
        debouncedEmit,
        setCurrentData,
        setErrors
      )

      expect(setCurrentData).toHaveBeenCalled()
      const newData = setCurrentData.mock.calls[0][0]
      expect(newData.field).toBe('from_event')
    })
  })

  // ==========================================================================
  // onInputBase
  // ==========================================================================

  describe('onInputBase', () => {
    it('should deep merge structure data preserving siblings', () => {
      const setCurrentData = vi.fn()
      const debouncedEmit = vi.fn()

      const input = {
        isStructure: () => true
      }
      const currentData = {
        section1: { title: 'Old' },
        section2: { body: 'Keep' }
      }
      const structureData = { section1: { title: 'New' } }

      handlers.onInputBase(
        structureData,
        input,
        0,
        currentData,
        { isFlatten: false },
        debouncedEmit,
        setCurrentData
      )

      expect(setCurrentData).toHaveBeenCalled()
      const newData = setCurrentData.mock.calls[0][0]
      expect(newData.section1.title).toBe('New')
      expect(newData.section2.body).toBe('Keep')
    })

    it('should handle flatten mode with structure data', () => {
      const setCurrentData = vi.fn()
      const debouncedEmit = vi.fn()

      const input = { isStructure: () => true }
      const currentData = { field1: 'a', field2: 'b' }
      const structureData = { field1: 'new_a', field3: 'c' }

      handlers.onInputBase(
        structureData,
        input,
        0,
        currentData,
        { isFlatten: true },
        debouncedEmit,
        setCurrentData
      )

      expect(setCurrentData).toHaveBeenCalled()
      const newData = setCurrentData.mock.calls[0][0]
      expect(newData.field1).toBe('new_a')
      expect(newData.field2).toBe('b')
      expect(newData.field3).toBe('c')
    })

    it('should skip emit if data unchanged', () => {
      const setCurrentData = vi.fn()
      const debouncedEmit = vi.fn()

      const input = { isStructure: () => true }
      const currentData = { field: 'same' }

      handlers.onInputBase(
        { field: 'same' },
        input,
        0,
        currentData,
        { isFlatten: true },
        debouncedEmit,
        setCurrentData
      )

      expect(setCurrentData).not.toHaveBeenCalled()
      expect(debouncedEmit).not.toHaveBeenCalled()
    })
  })
})
