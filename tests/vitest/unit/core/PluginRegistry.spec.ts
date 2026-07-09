import { describe, it, expect, beforeEach, vi } from 'vitest'
import { pluginRegistry, InputPlugin } from '../../../../src/core/PluginRegistry'

describe('PluginRegistry - Unit Tests', () => {
  beforeEach(() => {
    // Clear registry before each test
    pluginRegistry.clear()
  })

  describe('register', () => {
    it('should register new plugin', () => {
      const plugin: InputPlugin = {
        name: 'CustomInput',
        type: 'custom-input',
        component: { name: 'CustomInput', template: '<div />' } as any
      }

      pluginRegistry.register(plugin)

      expect(pluginRegistry.has('custom-input')).toBe(true)
    })

    it('should register plugin with full metadata', () => {
      const plugin: InputPlugin = {
        name: 'AdvancedInput',
        type: 'advanced-input',
        component: { name: 'AdvancedInput' } as any,
        description: 'An advanced input component',
        kind: 'input',
        version: '1.0.0',
        dependencies: ['lodash', 'vue'],
        tags: ['advanced', 'custom']
      }

      pluginRegistry.register(plugin)

      const registered = pluginRegistry.getPlugin('advanced-input')
      expect(registered).toEqual(plugin)
    })

    it('should override existing plugin with warning', () => {
      const plugin1: InputPlugin = {
        name: 'Plugin1',
        type: 'same-type',
        component: { name: 'Component1' } as any
      }

      const plugin2: InputPlugin = {
        name: 'Plugin2',
        type: 'same-type',
        component: { name: 'Component2' } as any
      }

      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

      pluginRegistry.register(plugin1)
      pluginRegistry.register(plugin2)

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('already registered')
      )

      const registered = pluginRegistry.getPlugin('same-type')
      expect(registered?.name).toBe('Plugin2')

      consoleSpy.mockRestore()
    })

    it('should increment version on register', () => {
      const initialVersion = pluginRegistry.version

      const plugin: InputPlugin = {
        name: 'Test',
        type: 'test',
        component: {} as any
      }

      pluginRegistry.register(plugin)

      expect(pluginRegistry.version).toBe(initialVersion + 1)
    })

    it('should log registration', () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {})

      const plugin: InputPlugin = {
        name: 'LogTest',
        type: 'log-test',
        component: {} as any
      }

      pluginRegistry.register(plugin)

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Plugin registered')
      )

      consoleSpy.mockRestore()
    })
  })

  describe('unregister', () => {
    it('should unregister existing plugin', () => {
      const plugin: InputPlugin = {
        name: 'ToRemove',
        type: 'to-remove',
        component: {} as any
      }

      pluginRegistry.register(plugin)
      expect(pluginRegistry.has('to-remove')).toBe(true)

      pluginRegistry.unregister('to-remove')

      expect(pluginRegistry.has('to-remove')).toBe(false)
    })

    it('should handle unregistering non-existent plugin', () => {
      expect(() => {
        pluginRegistry.unregister('non-existent')
      }).not.toThrow()
    })

    it('should increment version on unregister', () => {
      const plugin: InputPlugin = {
        name: 'Test',
        type: 'test',
        component: {} as any
      }

      pluginRegistry.register(plugin)
      const versionAfterRegister = pluginRegistry.version

      pluginRegistry.unregister('test')

      expect(pluginRegistry.version).toBe(versionAfterRegister + 1)
    })

    it('should log unregistration', () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {})

      const plugin: InputPlugin = {
        name: 'LogTest',
        type: 'log-test',
        component: {} as any
      }

      pluginRegistry.register(plugin)
      consoleSpy.mockClear()

      pluginRegistry.unregister('log-test')

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Plugin unregistered')
      )

      consoleSpy.mockRestore()
    })
  })

  describe('get', () => {
    it('should get component by type', () => {
      const component = { name: 'TestComponent', template: '<div />' } as any
      const plugin: InputPlugin = {
        name: 'Test',
        type: 'test',
        component
      }

      pluginRegistry.register(plugin)

      const retrieved = pluginRegistry.get('test')
      expect(retrieved).toBe(component)
    })

    it('should return null for non-existent type', () => {
      const retrieved = pluginRegistry.get('non-existent')
      expect(retrieved).toBeNull()
    })
  })

  describe('getPlugin', () => {
    it('should get full plugin metadata', () => {
      const plugin: InputPlugin = {
        name: 'FullMetadata',
        type: 'full-metadata',
        component: {} as any,
        description: 'Test plugin',
        kind: 'input',
        version: '1.0.0'
      }

      pluginRegistry.register(plugin)

      const retrieved = pluginRegistry.getPlugin('full-metadata')
      expect(retrieved).toEqual(plugin)
    })

    it('should return null for non-existent plugin', () => {
      const retrieved = pluginRegistry.getPlugin('non-existent')
      expect(retrieved).toBeNull()
    })
  })

  describe('getAll', () => {
    it('should return all registered plugins', () => {
      const plugin1: InputPlugin = {
        name: 'Plugin1',
        type: 'plugin1',
        component: {} as any
      }

      const plugin2: InputPlugin = {
        name: 'Plugin2',
        type: 'plugin2',
        component: {} as any
      }

      pluginRegistry.register(plugin1)
      pluginRegistry.register(plugin2)

      const all = pluginRegistry.getAll()

      expect(all.size).toBe(2)
      expect(all.has('plugin1')).toBe(true)
      expect(all.has('plugin2')).toBe(true)
    })

    it('should return empty map when no plugins registered', () => {
      const all = pluginRegistry.getAll()

      expect(all.size).toBe(0)
      expect(all).toBeInstanceOf(Map)
    })

    it('should return a copy of the plugins map', () => {
      const plugin: InputPlugin = {
        name: 'Test',
        type: 'test',
        component: {} as any
      }

      pluginRegistry.register(plugin)

      const all1 = pluginRegistry.getAll()
      const all2 = pluginRegistry.getAll()

      // Should be different instances
      expect(all1).not.toBe(all2)

      // But with same content
      expect(all1.size).toBe(all2.size)
    })
  })

  describe('has', () => {
    it('should return true for registered plugin', () => {
      const plugin: InputPlugin = {
        name: 'Test',
        type: 'test',
        component: {} as any
      }

      pluginRegistry.register(plugin)

      expect(pluginRegistry.has('test')).toBe(true)
    })

    it('should return false for non-registered plugin', () => {
      expect(pluginRegistry.has('non-existent')).toBe(false)
    })

    it('should return false after unregistering', () => {
      const plugin: InputPlugin = {
        name: 'Test',
        type: 'test',
        component: {} as any
      }

      pluginRegistry.register(plugin)
      pluginRegistry.unregister('test')

      expect(pluginRegistry.has('test')).toBe(false)
    })
  })

  describe('clear', () => {
    it('should remove all plugins', () => {
      const plugin1: InputPlugin = {
        name: 'Plugin1',
        type: 'plugin1',
        component: {} as any
      }

      const plugin2: InputPlugin = {
        name: 'Plugin2',
        type: 'plugin2',
        component: {} as any
      }

      pluginRegistry.register(plugin1)
      pluginRegistry.register(plugin2)

      pluginRegistry.clear()

      expect(pluginRegistry.has('plugin1')).toBe(false)
      expect(pluginRegistry.has('plugin2')).toBe(false)
      expect(pluginRegistry.getAll().size).toBe(0)
    })

    it('should increment version on clear', () => {
      const versionBefore = pluginRegistry.version

      pluginRegistry.clear()

      expect(pluginRegistry.version).toBe(versionBefore + 1)
    })
  })

  describe('version tracking', () => {
    it('should have initial version', () => {
      expect(typeof pluginRegistry.version).toBe('number')
      expect(pluginRegistry.version).toBeGreaterThanOrEqual(0)
    })

    it('should increment version on each modification', () => {
      const v0 = pluginRegistry.version

      pluginRegistry.register({
        name: 'Test1',
        type: 'test1',
        component: {} as any
      })
      const v1 = pluginRegistry.version
      expect(v1).toBe(v0 + 1)

      pluginRegistry.register({
        name: 'Test2',
        type: 'test2',
        component: {} as any
      })
      const v2 = pluginRegistry.version
      expect(v2).toBe(v1 + 1)

      pluginRegistry.unregister('test1')
      const v3 = pluginRegistry.version
      expect(v3).toBe(v2 + 1)

      pluginRegistry.clear()
      const v4 = pluginRegistry.version
      expect(v4).toBe(v3 + 1)
    })
  })

  describe('plugin types', () => {
    it('should handle input kind plugins', () => {
      const plugin: InputPlugin = {
        name: 'InputPlugin',
        type: 'input-plugin',
        component: {} as any,
        kind: 'input'
      }

      pluginRegistry.register(plugin)

      const retrieved = pluginRegistry.getPlugin('input-plugin')
      expect(retrieved?.kind).toBe('input')
    })

    it('should handle structure kind plugins', () => {
      const plugin: InputPlugin = {
        name: 'StructurePlugin',
        type: 'structure-plugin',
        component: {} as any,
        kind: 'structure'
      }

      pluginRegistry.register(plugin)

      const retrieved = pluginRegistry.getPlugin('structure-plugin')
      expect(retrieved?.kind).toBe('structure')
    })

    it('should handle utility kind plugins', () => {
      const plugin: InputPlugin = {
        name: 'UtilityPlugin',
        type: 'utility-plugin',
        component: {} as any,
        kind: 'utility'
      }

      pluginRegistry.register(plugin)

      const retrieved = pluginRegistry.getPlugin('utility-plugin')
      expect(retrieved?.kind).toBe('utility')
    })
  })

  describe('edge cases', () => {
    it('should handle empty type string', () => {
      const plugin: InputPlugin = {
        name: 'EmptyType',
        type: '',
        component: {} as any
      }

      pluginRegistry.register(plugin)

      expect(pluginRegistry.has('')).toBe(true)
    })

    it('should handle special characters in type', () => {
      const plugin: InputPlugin = {
        name: 'Special',
        type: 'my-custom-input-v2.0',
        component: {} as any
      }

      pluginRegistry.register(plugin)

      expect(pluginRegistry.has('my-custom-input-v2.0')).toBe(true)
    })

    it('should handle plugins with dependencies', () => {
      const plugin: InputPlugin = {
        name: 'DependentPlugin',
        type: 'dependent',
        component: {} as any,
        dependencies: ['lodash', 'axios', 'moment']
      }

      pluginRegistry.register(plugin)

      const retrieved = pluginRegistry.getPlugin('dependent')
      expect(retrieved?.dependencies).toEqual(['lodash', 'axios', 'moment'])
    })

    it('should handle plugins with tags', () => {
      const plugin: InputPlugin = {
        name: 'TaggedPlugin',
        type: 'tagged',
        component: {} as any,
        tags: ['advanced', 'experimental', 'beta']
      }

      pluginRegistry.register(plugin)

      const retrieved = pluginRegistry.getPlugin('tagged')
      expect(retrieved?.tags).toEqual(['advanced', 'experimental', 'beta'])
    })
  })

  describe('performance', () => {
    it('should handle many plugins efficiently', () => {
      const start = Date.now()

      // Register 1000 plugins
      for (let i = 0; i < 1000; i++) {
        pluginRegistry.register({
          name: `Plugin${i}`,
          type: `plugin-${i}`,
          component: {} as any
        })
      }

      const duration = Date.now() - start

      expect(pluginRegistry.getAll().size).toBe(1000)
      expect(duration).toBeLessThan(1000) // Should be fast
    })

    it('should lookup plugins quickly', () => {
      // Register many plugins
      for (let i = 0; i < 100; i++) {
        pluginRegistry.register({
          name: `Plugin${i}`,
          type: `plugin-${i}`,
          component: {} as any
        })
      }

      const start = Date.now()

      // Lookup 100 times
      for (let i = 0; i < 100; i++) {
        pluginRegistry.has(`plugin-${i}`)
      }

      const duration = Date.now() - start

      expect(duration).toBeLessThan(100) // Lookups should be instant
    })
  })
})
