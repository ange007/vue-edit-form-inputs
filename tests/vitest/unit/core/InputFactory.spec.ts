import { describe, it, expect, beforeEach, vi } from 'vitest';
import { InputFactory } from '../../../../src/core/InputFactory';

describe('InputFactory - Unit Tests', () => {
  let inputFactory: InputFactory;

  beforeEach(() => {
    inputFactory = new InputFactory();
  });

  describe('constructor', () => {
    it('should create InputFactory instance', () => {
      const factory = new InputFactory();
      expect(factory).toBeInstanceOf(InputFactory);
    });

    it('should initialize with options', () => {
      const factory = new InputFactory({ debug: true });
      expect(factory).toBeInstanceOf(InputFactory);
    });

    it('should register default input types on initialization', () => {
      const types = inputFactory.getInputTypes();
      expect(types.length).toBeGreaterThan(0);
    });
  });

  describe('registerInputType', () => {
    it('should register new input type', () => {
      const mockComponent = { name: 'CustomInput', template: '<div />' };
      const mockConstructor = vi.fn() as any;

      inputFactory.registerInputType('custom', mockComponent, mockConstructor);

      expect(inputFactory.hasInputType('custom')).toBe(true);
    });

    it('should register input type without constructor', () => {
      const mockComponent = { name: 'SimpleInput', template: '<div />' };

      inputFactory.registerInputType('simple', mockComponent);

      expect(inputFactory.hasInputType('simple')).toBe(true);
    });

    it('should override existing input type', () => {
      const component1 = { name: 'Component1' };
      const component2 = { name: 'Component2' };

      inputFactory.registerInputType('test', component1 as any);
      inputFactory.registerInputType('test', component2 as any);

      expect(inputFactory.hasInputType('test')).toBe(true);
    });

    it('should register input type with default props', () => {
      const mockComponent = { name: 'Input' };
      const defaultProps = { placeholder: 'Enter value', maxLength: 100 };

      inputFactory.registerInputType('withProps', mockComponent as any, undefined, {
        defaultProps
      });

      expect(inputFactory.hasInputType('withProps')).toBe(true);
    });

    it('should register input type with validator', () => {
      const mockComponent = { name: 'ValidatedInput' };
      const validator = (schema: any) => schema.key !== undefined;

      inputFactory.registerInputType('validated', mockComponent as any, undefined, {
        validator
      });

      expect(inputFactory.hasInputType('validated')).toBe(true);
    });
  });

  describe('unregisterInputType', () => {
    it('should unregister existing input type', () => {
      const mockComponent = { name: 'TempInput' };

      inputFactory.registerInputType('temp', mockComponent as any);
      expect(inputFactory.hasInputType('temp')).toBe(true);

      inputFactory.unregisterInputType('temp');

      expect(inputFactory.hasInputType('temp')).toBe(false);
    });

    it('should handle unregistering non-existent type', () => {
      expect(() => {
        inputFactory.unregisterInputType('nonExistent');
      }).not.toThrow();
    });
  });

  describe('hasInputType', () => {
    it('should return true for registered types', () => {
      const types = inputFactory.getInputTypes();

      if (types.length > 0) {
        expect(inputFactory.hasInputType(types[0])).toBe(true);
      }
    });

    it('should return false for unregistered type', () => {
      expect(inputFactory.hasInputType('nonExistentType')).toBe(false);
    });

    it('should check plugin registry', () => {
      // Plugin registry should be integrated
      expect(typeof inputFactory.hasInputType('test')).toBe('boolean');
    });
  });

  describe('getInputTypes', () => {
    it('should return array of registered types', () => {
      const types = inputFactory.getInputTypes();

      expect(Array.isArray(types)).toBe(true);
      expect(types.length).toBeGreaterThan(0);
    });

    it('should include custom registered types', () => {
      const mockComponent = { name: 'CustomType' };

      inputFactory.registerInputType('customType', mockComponent as any);
      const types = inputFactory.getInputTypes();

      expect(types).toContain('customType');
    });

    it('should not include unregistered types', () => {
      const types = inputFactory.getInputTypes();

      expect(types).not.toContain('definitelyNotRegistered');
    });
  });

  describe('createInput', () => {
    it('should throw error for unknown input type', () => {
      const schema = { type: 'unknownType', key: 'test' };

      expect(() => {
        inputFactory.createInput(schema);
      }).toThrow();
    });

    it('should create input for registered type', () => {
      // Create a proper class constructor for mocking
      class MockInputClass {
        schema: any;
        constructor(schema: any) {
          this.schema = schema;
        }
        getType() {
          return this.schema.type;
        }
        getKey() {
          return this.schema.key;
        }
      }

      const mockComponent = { name: 'MockInput' };

      inputFactory.registerInputType('mock', mockComponent as any, MockInputClass as any);

      const schema = { type: 'mock', key: 'testField' };
      const input = inputFactory.createInput(schema);

      expect(input).toBeDefined();
      expect(input?.getType()).toBe('mock');
      expect(input?.getKey()).toBe('testField');
    });
  });

  describe('createInputSync', () => {
    it('should create input synchronously', () => {
      // Create a proper class constructor for mocking
      class SyncInputClass {
        schema: any;
        constructor(schema: any) {
          this.schema = schema;
        }
        getType() {
          return this.schema.type;
        }
      }

      const mockComponent = { name: 'SyncInput' };

      inputFactory.registerInputType('sync', mockComponent as any, SyncInputClass as any);

      const schema = { type: 'sync', key: 'field' };
      const input = inputFactory.createInputSync(schema);

      expect(input).toBeDefined();
      expect(input?.getType()).toBe('sync');
    });

    it('should return null for unknown type', () => {
      const schema = { type: 'unknown', key: 'field' };

      const input = inputFactory.createInputSync(schema);

      expect(input).toBeNull();
    });
  });

  describe('default input types', () => {
    it('should have text input registered', () => {
      expect(inputFactory.hasInputType('text')).toBe(true);
    });

    it('should have common input types registered', () => {
      const commonTypes = ['text', 'email', 'number', 'select', 'checkbox', 'textarea'];

      const registeredTypes = inputFactory.getInputTypes();

      // At least some common types should be registered
      const hasCommonTypes = commonTypes.some(type => registeredTypes.includes(type));
      expect(hasCommonTypes).toBe(true);
    });
  });

  describe('getComponent', () => {
    it('should return component for registered type', () => {
      const mockComponent = { name: 'TestComponent', template: '<div />' };

      inputFactory.registerInputType('testType', mockComponent as any);

      const component = inputFactory.getComponent('testType');

      expect(component).toBeDefined();
    });

    it('should return null for unregistered type', () => {
      const component = inputFactory.getComponent('unregisteredType');

      expect(component).toBeNull();
    });
  });

  describe('validateSchema', () => {
    it('should validate schema with registered validator', () => {
      const validator = vi.fn().mockReturnValue(true);
      const mockComponent = { name: 'ValidatedInput' };

      inputFactory.registerInputType('validated', mockComponent as any, undefined, {
        validator
      });

      const schema = { type: 'validated', key: 'field' };
      const isValid = inputFactory.validateSchema('validated', schema);

      expect(isValid).toBe(true);
      expect(validator).toHaveBeenCalledWith(schema);
    });

    it('should return true if no validator registered', () => {
      const mockComponent = { name: 'NoValidator' };

      inputFactory.registerInputType('noValidator', mockComponent as any);

      const schema = { type: 'noValidator', key: 'field' };
      const isValid = inputFactory.validateSchema('noValidator', schema);

      expect(isValid).toBe(true);
    });

    it('should return false for invalid schema', () => {
      const validator = vi.fn().mockReturnValue(false);
      const mockComponent = { name: 'StrictInput' };

      inputFactory.registerInputType('strict', mockComponent as any, undefined, {
        validator
      });

      const schema = { type: 'strict' }; // Missing required key
      const isValid = inputFactory.validateSchema('strict', schema);

      expect(isValid).toBe(false);
    });
  });

  describe('edge cases', () => {
    it('should handle empty type string', () => {
      expect(inputFactory.hasInputType('')).toBe(false);
    });

    it('should handle null type', () => {
      expect(inputFactory.hasInputType(null as any)).toBe(false);
    });

    it('should handle undefined type', () => {
      expect(inputFactory.hasInputType(undefined as any)).toBe(false);
    });

    it('should handle schema without type', () => {
      const schema = { key: 'field' } as any;

      expect(() => {
        inputFactory.createInput(schema);
      }).toThrow();
    });

    it('should handle case-sensitive types', () => {
      const mockComponent = { name: 'CaseSensitive' };

      inputFactory.registerInputType('CaseSensitive', mockComponent as any);

      expect(inputFactory.hasInputType('CaseSensitive')).toBe(true);
      expect(inputFactory.hasInputType('casesensitive')).toBe(false);
    });
  });

  describe('debug mode', () => {
    it('should enable debug logging when debug option is true', () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      const debugFactory = new InputFactory({ debug: true });

      expect(consoleSpy).toHaveBeenCalled();

      consoleSpy.mockRestore();
    });

    it('should not log when debug is disabled', () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      const factory = new InputFactory({ debug: false });
      const mockComponent = { name: 'Silent' };
      factory.registerInputType('silent', mockComponent as any);

      // Should have minimal logging
      expect(consoleSpy).not.toHaveBeenCalledWith(expect.stringContaining('Registered input type: silent'));

      consoleSpy.mockRestore();
    });
  });

  describe('performance', () => {
    it('should handle many input types efficiently', () => {
      const start = Date.now();

      // Register 100 types
      for (let i = 0; i < 100; i++) {
        inputFactory.registerInputType(`type${i}`, { name: `Type${i}` } as any);
      }

      const types = inputFactory.getInputTypes();

      const duration = Date.now() - start;

      expect(types.length).toBeGreaterThanOrEqual(100);
      expect(duration).toBeLessThan(1000); // Should be fast
    });
  });
});
