// Export all utilities
export * from './vue-compat';
export * from './helpers';
import { version as PACKAGE_VERSION } from '../version';

// Import core utilities for convenience
import { initVueCompat } from './vue-compat';
import {
  objectUtils,
  arrayUtils,
  stringUtils,
  numberUtils,
  dateUtils,
  validationUtils,
  domUtils,
  eventUtils,
  colorUtils,
  fileUtils
} from './helpers';

// Combined utilities object
export const utils = {
  object: objectUtils,
  array: arrayUtils,
  string: stringUtils,
  number: numberUtils,
  date: dateUtils,
  validation: validationUtils,
  dom: domUtils,
  event: eventUtils,
  color: colorUtils,
  file: fileUtils
};

// Initialize all utilities
export function initUtils() {
  const vueCompat = initVueCompat();

  console.log('[Utils] Initialized all utilities');

  return {
    vueCompat,
    utils
  };
}

// Package-level utilities
export const packageUtils = {
  // Generate unique ID
  generateId: (prefix = 'efi'): string => {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  },

  // Log with package prefix
  log: (message: string, ...args: any[]): void => {
    console.log(`[VueEditFormInputs] ${message}`, ...args);
  },

  // Warn with package prefix
  warn: (message: string, ...args: any[]): void => {
    console.warn(`[VueEditFormInputs] ${message}`, ...args);
  },

  // Error with package prefix
  error: (message: string, ...args: any[]): void => {
    console.error(`[VueEditFormInputs] ${message}`, ...args);
  },

  // Get package version
  getVersion: (): string => PACKAGE_VERSION,

  // Check browser compatibility
  checkBrowserSupport: (): { supported: boolean; issues: string[] } => {
    const issues: string[] = [];

    // Check ES6 Promise support
    if (!window.Promise) {
      issues.push('Promise not supported');
    }

    // Check Proxy support (required for Vue 3)
    if (!window.Proxy) {
      issues.push('Proxy not supported (required for Vue 3)');
    }

    // Check Map/Set support
    if (!window.Map || !window.Set) {
      issues.push('Map/Set not supported');
    }

    // Check Symbol support
    if (!window.Symbol) {
      issues.push('Symbol not supported');
    }

    return {
      supported: issues.length === 0,
      issues
    };
  },

  // Check required dependencies
  checkDependencies: (): { missing: string[]; available: string[] } => {
    const dependencies = ['lodash', 'vue-demi'];
    const missing: string[] = [];
    const available: string[] = [];

    for (const dep of dependencies) {
      try {
        require.resolve(dep);
        available.push(dep);
      } catch {
        missing.push(dep);
      }
    }

    return { missing, available };
  },

  // Collect debug information
  getDebugInfo: () => {
    const vueCompat = initVueCompat();
    const browserSupport = packageUtils.checkBrowserSupport();
    const dependencies = packageUtils.checkDependencies();

    return {
      version: packageUtils.getVersion(),
      vue: {
        version: vueCompat.version,
        isVue2: vueCompat.isVue2,
        isVue3: vueCompat.isVue3
      },
      browser: browserSupport,
      dependencies,
      timestamp: new Date().toISOString()
    };
  }
};

// Package constants
export const PACKAGE_CONSTANTS = {
  NAME: 'vue-edit-form-inputs',
  VERSION: PACKAGE_VERSION,
  AUTHOR: 'Your Name',

  // Default settings
  DEFAULTS: {
    DEBOUNCE_DELAY: 500,
    VALIDATION_DELAY: 300,
    DEEP_LEVEL_LIMIT: 10,
    MAX_INSTANCES: 3,
    CACHE_TIMEOUT: 5000
  },

  // Event names
  EVENTS: {
    INPUT_CHANGE: 'input:change',
    FORM_UPDATE: 'form:update',
    VALIDATION_ERROR: 'validation:error',
    COMPONENT_MOUNT: 'component:mount',
    COMPONENT_UNMOUNT: 'component:unmount'
  },

  // CSS classes
  CSS_CLASSES: {
    CONTAINER: 'vue-edit-form-inputs',
    INPUT: 'vue-edit-form-input',
    STRUCTURE: 'vue-edit-form-structure',
    ERROR: 'vue-edit-form-error',
    LOADING: 'vue-edit-form-loading'
  },

  // Data attributes
  DATA_ATTRIBUTES: {
    TYPE: 'data-efi-type',
    KEY: 'data-efi-key',
    LEVEL: 'data-efi-level',
    INSTANCE: 'data-efi-instance'
  }
};

// Error type enum
export enum ErrorTypes {
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  SCHEMA_ERROR = 'SCHEMA_ERROR',
  COMPONENT_ERROR = 'COMPONENT_ERROR',
  ADAPTER_ERROR = 'ADAPTER_ERROR',
  DEPENDENCY_ERROR = 'DEPENDENCY_ERROR'
}

// Package error class
export class PackageError extends Error {
  public type: ErrorTypes
  public details?: any
  public timestamp: Date

  constructor(type: ErrorTypes, message: string, details?: any) {
    super(message);
    this.name = 'PackageError';
    this.type = type;
    this.details = details;
    this.timestamp = new Date();
  }

  override toString(): string {
    return `[${this.type}] ${this.message}${this.details ? ` - ${JSON.stringify(this.details)}` : ''}`;
  }

  toJSON(): Record<string, unknown> {
    return {
      name: this.name,
      type: this.type,
      message: this.message,
      details: this.details,
      timestamp: this.timestamp.toISOString(),
      stack: this.stack
    };
  }
}

// Factory for creating package errors
export function createPackageError(type: ErrorTypes, message: string, details?: any): PackageError {
  return new PackageError(type, message, details);
}

// Error handler
export const errorHandler = {
  // Handle an error
  handle: (error: Error | PackageError, context?: string): void => {
    const isPackageError = error instanceof PackageError;
    const errorInfo = isPackageError ? error.toJSON() : {
      name: error.name,
      message: error.message,
      stack: error.stack
    };

    packageUtils.error(`Error${context ? ` in ${context}` : ''}:`, errorInfo);

    // Can be extended to send errors to a server
    // sendErrorToServer(errorInfo)
  },

  // Create and handle an error
  create: (type: ErrorTypes, message: string, details?: any, context?: string): PackageError => {
    const error = createPackageError(type, message, details);

    errorHandler.handle(error, context);

    return error;
  }
};

// Package event bus
export class PackageEventBus {
  private events: Map<string, Array<(...args: any[]) => void>> = new Map()

  // Subscribe to an event; returns unsubscribe function
  on(event: string, callback: (...args: any[]) => void): () => void {
    if (!this.events.has(event)) {
      this.events.set(event, []);
    }

    this.events.get(event)!.push(callback);

    return () => {
      const callbacks = this.events.get(event);

      if (callbacks) {
        const index = callbacks.indexOf(callback);

        if (index > -1) {
          callbacks.splice(index, 1);
        }
      }
    };
  }

  // Subscribe once; auto-unsubscribes after first call
  once(event: string, callback: (...args: any[]) => void): void {
    const unsubscribe = this.on(event, (...args: any[]) => {
      callback(...args);
      unsubscribe();
    });
  }

  // Emit an event
  emit(event: string, ...args: any[]): void {
    const callbacks = this.events.get(event);

    if (callbacks) {
      callbacks.forEach(callback => {
        try {
          callback(...args);
        } catch (error) {
          errorHandler.handle(error as Error, `event:${event}`);
        }
      });
    }
  }

  // Remove all listeners for an event
  off(event: string): void {
    this.events.delete(event);
  }

  // Clear all events
  clear(): void {
    this.events.clear();
  }

  // Get list of registered event names
  getEvents(): string[] {
    return Array.from(this.events.keys());
  }
}

// Global event bus instance
export const globalEventBus = new PackageEventBus();
