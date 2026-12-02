import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ValidationEngine } from '../../../../src/core/ValidationEngine';

describe('ValidationEngine - Unit Tests', () => {
  let validationEngine: ValidationEngine;

  beforeEach(() => {
    validationEngine = new ValidationEngine();
  });

  describe('constructor', () => {
    it('should create ValidationEngine instance', () => {
      const engine = new ValidationEngine();
      expect(engine).toBeInstanceOf(ValidationEngine);
    });

    it('should register default rules on initialization', () => {
      const rules = validationEngine.getRules();
      expect(rules.length).toBeGreaterThan(0);
      expect(rules).toContain('required');
      expect(rules).toContain('email');
    });
  });

  describe('registerRule', () => {
    it('should register custom validation rule', () => {
      const validator = (value: any) => value === 'test';

      validationEngine.registerRule('customRule', validator, 'Must be test');

      expect(validationEngine.hasRule('customRule')).toBe(true);
    });

    it('should override existing rule', () => {
      const validator1 = (value: any) => value.length > 5;
      const validator2 = (value: any) => value.length > 10;

      validationEngine.registerRule('minLength', validator1);
      validationEngine.registerRule('minLength', validator2);

      expect(validationEngine.hasRule('minLength')).toBe(true);
    });

    it('should register async rule', () => {
      const asyncValidator = async (value: any) => {
        await new Promise(resolve => setTimeout(resolve, 10));
        return value === 'valid';
      };

      validationEngine.registerRule('asyncRule', asyncValidator, 'Async validation failed', { async: true });

      expect(validationEngine.hasRule('asyncRule')).toBe(true);
    });
  });

  describe('unregisterRule', () => {
    it('should unregister existing rule', () => {
      validationEngine.registerRule('tempRule', () => true);
      expect(validationEngine.hasRule('tempRule')).toBe(true);

      validationEngine.unregisterRule('tempRule');

      expect(validationEngine.hasRule('tempRule')).toBe(false);
    });

    it('should handle unregistering non-existent rule', () => {
      expect(() => {
        validationEngine.unregisterRule('nonExistentRule');
      }).not.toThrow();
    });
  });

  describe('hasRule', () => {
    it('should return true for existing rule', () => {
      expect(validationEngine.hasRule('required')).toBe(true);
      expect(validationEngine.hasRule('email')).toBe(true);
    });

    it('should return false for non-existent rule', () => {
      expect(validationEngine.hasRule('nonExistent')).toBe(false);
    });
  });

  describe('getRules', () => {
    it('should return array of registered rule names', () => {
      const rules = validationEngine.getRules();

      expect(Array.isArray(rules)).toBe(true);
      expect(rules.length).toBeGreaterThan(0);
    });

    it('should include custom rules', () => {
      validationEngine.registerRule('custom', () => true);
      const rules = validationEngine.getRules();

      expect(rules).toContain('custom');
    });
  });

  describe('validateValue', () => {
    it('should validate value with required rule', async () => {
      const result = await validationEngine.validateValue('test', [{ name: 'required', params: [] }]);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should fail validation for empty required field', async () => {
      const result = await validationEngine.validateValue('', [{ name: 'required', params: [] }]);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should validate email format', async () => {
      const validEmail = await validationEngine.validateValue('test@example.com', [{ name: 'email', params: [] }]);

      expect(validEmail.valid).toBe(true);

      const invalidEmail = await validationEngine.validateValue('invalid-email', [{ name: 'email', params: [] }]);

      expect(invalidEmail.valid).toBe(false);
    });

    it('should validate multiple rules', async () => {
      const result = await validationEngine.validateValue('test@example.com', [
        { name: 'required', params: [] },
        { name: 'email', params: [] }
      ]);

      expect(result.valid).toBe(true);
    });

    it('should collect all errors from failed rules', async () => {
      validationEngine.registerRule('mustBeShort', value => value.length < 3, 'Too long');
      validationEngine.registerRule('mustBeNumeric', value => /^\d+$/.test(value), 'Must be numeric');

      const result = await validationEngine.validateValue('test', [
        { name: 'mustBeShort', params: [] },
        { name: 'mustBeNumeric', params: [] }
      ]);

      expect(result.valid).toBe(false);
      expect(result.errors.length).toBe(2);
    });

    it('should use custom error message if provided', async () => {
      const result = await validationEngine.validateValue('', [
        { name: 'required', params: [], message: 'Custom error message' }
      ]);

      expect(result.errors).toContain('Custom error message');
    });

    it('should skip unknown rules', async () => {
      const result = await validationEngine.validateValue('test', [{ name: 'unknownRule', params: [] }]);

      // Should not fail, just skip unknown rule
      expect(result.valid).toBe(true);
    });
  });

  describe('default validation rules', () => {
    describe('required', () => {
      it('should pass for non-empty strings', async () => {
        const result = await validationEngine.validateValue('test', [{ name: 'required', params: [] }]);
        expect(result.valid).toBe(true);
      });

      it('should fail for empty strings', async () => {
        const result = await validationEngine.validateValue('', [{ name: 'required', params: [] }]);
        expect(result.valid).toBe(false);
      });

      it('should fail for null', async () => {
        const result = await validationEngine.validateValue(null, [{ name: 'required', params: [] }]);
        expect(result.valid).toBe(false);
      });

      it('should fail for undefined', async () => {
        const result = await validationEngine.validateValue(undefined, [{ name: 'required', params: [] }]);
        expect(result.valid).toBe(false);
      });
    });

    describe('email', () => {
      it('should pass for valid email', async () => {
        const emails = ['test@example.com', 'user.name@domain.co.uk', 'user+tag@example.com'];

        for (const email of emails) {
          const result = await validationEngine.validateValue(email, [{ name: 'email', params: [] }]);
          expect(result.valid).toBe(true);
        }
      });

      it('should fail for invalid email', async () => {
        const invalidEmails = ['notanemail', '@example.com', 'user@', 'user @example.com', 'a@b.c'];

        for (const email of invalidEmails) {
          const result = await validationEngine.validateValue(email, [{ name: 'email', params: [] }]);
          expect(result.valid).toBe(false);
        }
      });
    });

    describe('alpha', () => {
      it('should pass for Latin letters', async () => {
        const result = await validationEngine.validateValue('HelloWorld', [{ name: 'alpha', params: [] }]);
        expect(result.valid).toBe(true);
      });

      it('should pass for Cyrillic letters', async () => {
        const result = await validationEngine.validateValue('ПривітСвіт', [{ name: 'alpha', params: [] }]);
        expect(result.valid).toBe(true);
      });

      it('should pass for mixed Latin and Cyrillic', async () => {
        const result = await validationEngine.validateValue('HelloПривіт', [{ name: 'alpha', params: [] }]);
        expect(result.valid).toBe(true);
      });

      it('should fail for digits', async () => {
        const result = await validationEngine.validateValue('abc123', [{ name: 'alpha', params: [] }]);
        expect(result.valid).toBe(false);
      });

      it('should fail for punctuation', async () => {
        const result = await validationEngine.validateValue('abc-def', [{ name: 'alpha', params: [] }]);
        expect(result.valid).toBe(false);
      });
    });

    describe('min', () => {
      it('should validate minimum length', async () => {
        validationEngine.registerRule(
          'min',
          (value, params) => {
            const min = params?.[0] || 0;
            return value.length >= min;
          },
          params => `Must be at least ${params?.[0]} characters`
        );

        const result = await validationEngine.validateValue('test', [{ name: 'min', params: [3] }]);

        expect(result.valid).toBe(true);
      });
    });

    describe('max', () => {
      it('should validate maximum length', async () => {
        validationEngine.registerRule(
          'max',
          (value, params) => {
            const max = params?.[0] || Infinity;
            return value.length <= max;
          },
          params => `Must be at most ${params?.[0]} characters`
        );

        const result = await validationEngine.validateValue('test', [{ name: 'max', params: [10] }]);

        expect(result.valid).toBe(true);
      });
    });
  });

  describe('async validation', () => {
    it('should handle async validators', async () => {
      const asyncValidator = async (value: any) => {
        await new Promise(resolve => setTimeout(resolve, 10));
        return value === 'valid';
      };

      validationEngine.registerRule('asyncTest', asyncValidator, 'Must be valid', { async: true });

      const validResult = await validationEngine.validateValue('valid', [{ name: 'asyncTest', params: [] }]);

      expect(validResult.valid).toBe(true);

      const invalidResult = await validationEngine.validateValue('invalid', [{ name: 'asyncTest', params: [] }]);

      expect(invalidResult.valid).toBe(false);
    });

    it('should handle multiple async validators', async () => {
      const async1 = async (value: any) => {
        await new Promise(resolve => setTimeout(resolve, 10));
        return value.length > 3;
      };

      const async2 = async (value: any) => {
        await new Promise(resolve => setTimeout(resolve, 10));
        return value.includes('@');
      };

      validationEngine.registerRule('async1', async1, 'Too short', { async: true });
      validationEngine.registerRule('async2', async2, 'Missing @', { async: true });

      const result = await validationEngine.validateValue('test@', [
        { name: 'async1', params: [] },
        { name: 'async2', params: [] }
      ]);

      expect(result.valid).toBe(true);
    });
  });

  describe('edge cases', () => {
    it('should handle validation of null value', async () => {
      const result = await validationEngine.validateValue(null, [{ name: 'required', params: [] }]);

      expect(result.valid).toBe(false);
    });

    it('should handle validation of undefined value', async () => {
      const result = await validationEngine.validateValue(undefined, [{ name: 'required', params: [] }]);

      expect(result.valid).toBe(false);
    });

    it('should handle empty rules array', async () => {
      const result = await validationEngine.validateValue('test', []);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should handle validator throwing error', async () => {
      const throwingValidator = () => {
        throw new Error('Validator error');
      };

      validationEngine.registerRule('throwing', throwingValidator);

      const result = await validationEngine.validateValue('test', [{ name: 'throwing', params: [] }]);

      // Should handle error gracefully
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });
  });

  describe('performance', () => {
    it('should validate quickly for simple rules', async () => {
      const start = Date.now();

      await validationEngine.validateValue('test@example.com', [
        { name: 'required', params: [] },
        { name: 'email', params: [] }
      ]);

      const duration = Date.now() - start;
      expect(duration).toBeLessThan(100); // Should be fast
    });
  });
});
