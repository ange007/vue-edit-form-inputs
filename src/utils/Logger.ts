/**
 * Logger utility for vue-edit-form-inputs
 * Provides filtered logging with levels and keys
 */

export interface LoggerOptions {
  enabled?: boolean
  level?: 'debug' | 'info' | 'warn' | 'error'
  allowedKeys?: string[]
  blockedKeys?: string[]
  prefix?: string
}

export class Logger {
  private options: LoggerOptions

  constructor(options: LoggerOptions = {}) {
    this.options = {
      enabled: false,
      level: 'warn',
      allowedKeys: [],
      blockedKeys: [],
      prefix: '[VueEditFormInputs]',
      ...options
    };
  }

  /**
   * Update logger options
   */
  updateOptions(options: Partial<LoggerOptions>) {
    this.options = { ...this.options, ...options };
  }

  /**
   * Check if logging is enabled for given level and key
   */
  private shouldLog(level: 'debug' | 'info' | 'warn' | 'error', key?: string): boolean {
    if (!this.options.enabled) {
return false;
}

    // Check level
    const levels = ['debug', 'info', 'warn', 'error'];
    const currentLevelIndex = levels.indexOf(this.options.level || 'debug');
    const messageLevelIndex = levels.indexOf(level);

    if (messageLevelIndex < currentLevelIndex) {
return false;
}

    // Check key filters
    if (key) {
      // If allowedKeys is set, only allow those keys
      if (this.options.allowedKeys && this.options.allowedKeys.length > 0) {
        if (!this.options.allowedKeys.includes(key)) {
return false;
}
      }

      // If blockedKeys is set, block those keys
      if (this.options.blockedKeys && this.options.blockedKeys.includes(key)) {
return false;
}
    }

    return true;
  }

  /**
   * Format log message
   */
  private formatMessage(level: string, key: string, message: string): string {
    const prefix = this.options.prefix || '[Logger]';
    const keyPart = key ? `[${key}]` : '';

    return `${prefix}${keyPart} ${message}`;
  }

  /**
   * Debug level logging
   */
  debug(key: string, message: string, data?: any) {
    if (!this.shouldLog('debug', key)) {
return;
}

    const formattedMessage = this.formatMessage('DEBUG', key, message);

    if (data !== undefined) {
      console.debug(formattedMessage, data);
    } else {
      console.debug(formattedMessage);
    }
  }

  /**
   * Info level logging
   */
  info(key: string, message: string, data?: any) {
    if (!this.shouldLog('info', key)) {
return;
}

    const formattedMessage = this.formatMessage('INFO', key, message);

    if (data !== undefined) {
      console.info(formattedMessage, data);
    } else {
      console.info(formattedMessage);
    }
  }

  /**
   * Warning level logging
   */
  warn(key: string, message: string, data?: any) {
    if (!this.shouldLog('warn', key)) {
return;
}

    const formattedMessage = this.formatMessage('WARN', key, message);

    if (data !== undefined) {
      console.warn(formattedMessage, data);
    } else {
      console.warn(formattedMessage);
    }
  }

  /**
   * Error level logging
   */
  error(key: string, message: string, data?: any) {
    if (!this.shouldLog('error', key)) {
return;
}

    const formattedMessage = this.formatMessage('ERROR', key, message);

    if (data !== undefined) {
      console.error(formattedMessage, data);
    } else {
      console.error(formattedMessage);
    }
  }

  /**
   * Log with custom level
   */
  log(level: 'debug' | 'info' | 'warn' | 'error', key: string, message: string, data?: any) {
    switch (level) {
      case 'debug':
        this.debug(key, message, data);
        break;
      case 'info':
        this.info(key, message, data);
        break;
      case 'warn':
        this.warn(key, message, data);
        break;
      case 'error':
        this.error(key, message, data);
        break;
    }
  }

  /**
   * Create child logger with specific key
   */
  child(key: string): Logger {
    return new Logger({
      ...this.options,
      prefix: `${this.options.prefix}[${key}]`
    });
  }

  /**
   * Get current options
   */
  getOptions(): LoggerOptions {
    return { ...this.options };
  }

  /**
   * Check if debug logging is enabled
   */
  isDebugEnabled(): boolean {
    return this.shouldLog('debug');
  }

  /**
   * Check if info logging is enabled
   */
  isInfoEnabled(): boolean {
    return this.shouldLog('info');
  }

  /**
   * Check if warn logging is enabled
   */
  isWarnEnabled(): boolean {
    return this.shouldLog('warn');
  }

  /**
   * Check if error logging is enabled
   */
  isErrorEnabled(): boolean {
    return this.shouldLog('error');
  }
}

// Global logger instance
let globalLogger: Logger | null = null;

/**
 * Get or create global logger instance
 */
export function getLogger(options?: LoggerOptions): Logger {
  if (!globalLogger) {
    globalLogger = new Logger(options);
  } else if (options) {
    globalLogger.updateOptions(options);
  }

  return globalLogger;
}

/**
 * Create logger from options object (for components)
 */
export function createLoggerFromOptions(options: { logging?: LoggerOptions }): Logger {
  const loggingOptions = options.logging || {};

  return new Logger(loggingOptions);
}

/**
 * Reset global logger
 */
export function resetGlobalLogger() {
  globalLogger = null;
}

// Export default logger instance
export default getLogger();
