export * from './helpers';
import { version as PACKAGE_VERSION } from '../version';

import { version as VUE_VERSION } from 'vue';

export const packageUtils = {
  generateId: (prefix = 'efi'): string => {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  },

  log: (message: string, ...args: any[]): void => {
    console.log(`[VueEditFormInputs] ${message}`, ...args);
  },

  warn: (message: string, ...args: any[]): void => {
    console.warn(`[VueEditFormInputs] ${message}`, ...args);
  },

  error: (message: string, ...args: any[]): void => {
    console.error(`[VueEditFormInputs] ${message}`, ...args);
  },

  getVersion: (): string => PACKAGE_VERSION,

  checkBrowserSupport: (): { supported: boolean; issues: string[] } => {
    const issues: string[] = [];

    if (!window.Promise) {
      issues.push('Promise not supported');
    }

    if (!window.Proxy) {
      issues.push('Proxy not supported (required for Vue 3)');
    }

    if (!window.Map || !window.Set) {
      issues.push('Map/Set not supported');
    }

    if (!window.Symbol) {
      issues.push('Symbol not supported');
    }

    return {
      supported: issues.length === 0,
      issues
    };
  },

  checkDependencies: (): { missing: string[]; available: string[] } => {
    const dependencies = ['vue'];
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

  getDebugInfo: () => {
    const browserSupport = packageUtils.checkBrowserSupport();
    const dependencies = packageUtils.checkDependencies();

    return {
      version: packageUtils.getVersion(),
      vue: {
        version: VUE_VERSION
      },
      browser: browserSupport,
      dependencies,
      timestamp: new Date().toISOString()
    };
  }
};

export const PACKAGE_CONSTANTS = {
  NAME: 'vue-edit-form-inputs',
  VERSION: PACKAGE_VERSION,
  AUTHOR: 'Your Name',

  DEFAULTS: {
    DEBOUNCE_DELAY: 500,
    VALIDATION_DELAY: 300,
    DEEP_LEVEL_LIMIT: 10,
    MAX_INSTANCES: 3,
    CACHE_TIMEOUT: 5000
  },

  EVENTS: {
    INPUT_CHANGE: 'input:change',
    FORM_UPDATE: 'form:update',
    VALIDATION_ERROR: 'validation:error',
    COMPONENT_MOUNT: 'component:mount',
    COMPONENT_UNMOUNT: 'component:unmount'
  },

  CSS_CLASSES: {
    CONTAINER: 'vue-edit-form-inputs',
    INPUT: 'vue-edit-form-input',
    STRUCTURE: 'vue-edit-form-structure',
    ERROR: 'vue-edit-form-error',
    LOADING: 'vue-edit-form-loading'
  },

  DATA_ATTRIBUTES: {
    TYPE: 'data-efi-type',
    KEY: 'data-efi-key',
    LEVEL: 'data-efi-level',
    INSTANCE: 'data-efi-instance'
  }
};

export enum ErrorTypes {
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  SCHEMA_ERROR = 'SCHEMA_ERROR',
  COMPONENT_ERROR = 'COMPONENT_ERROR',
  ADAPTER_ERROR = 'ADAPTER_ERROR',
  DEPENDENCY_ERROR = 'DEPENDENCY_ERROR'
}

export class PackageError extends Error {
  public type: ErrorTypes;
  public details?: any;
  public timestamp: Date;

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

export function createPackageError(type: ErrorTypes, message: string, details?: any): PackageError {
  return new PackageError(type, message, details);
}

export const errorHandler = {
  handle: (error: Error | PackageError, context?: string): void => {
    const isPackageError = error instanceof PackageError;
    const errorInfo = isPackageError
      ? error.toJSON()
      : {
          name: error.name,
          message: error.message,
          stack: error.stack
        };

    packageUtils.error(`Error${context ? ` in ${context}` : ''}:`, errorInfo);
  },

  create: (type: ErrorTypes, message: string, details?: any, context?: string): PackageError => {
    const error = createPackageError(type, message, details);

    errorHandler.handle(error, context);

    return error;
  }
};

export class PackageEventBus {
  private events: Map<string, Array<(...args: any[]) => void>> = new Map();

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

  once(event: string, callback: (...args: any[]) => void): void {
    const unsubscribe = this.on(event, (...args: any[]) => {
      callback(...args);
      unsubscribe();
    });
  }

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

  off(event: string): void {
    this.events.delete(event);
  }

  clear(): void {
    this.events.clear();
  }

  getEvents(): string[] {
    return Array.from(this.events.keys());
  }
}

export const globalEventBus = new PackageEventBus();
