export interface LoggerOptions {
  enabled?: boolean;
  level?: 'debug' | 'info' | 'warn' | 'error';
  allowedKeys?: string[];
  blockedKeys?: string[];
  prefix?: string;
}

export class Logger {
  private options: LoggerOptions;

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

  updateOptions(options: Partial<LoggerOptions>) {
    this.options = { ...this.options, ...options };
  }

  private shouldLog(level: 'debug' | 'info' | 'warn' | 'error', key?: string): boolean {
    if (!this.options.enabled) {
      return false;
    }

    const levels = ['debug', 'info', 'warn', 'error'];
    const currentLevelIndex = levels.indexOf(this.options.level || 'debug');
    const messageLevelIndex = levels.indexOf(level);

    if (messageLevelIndex < currentLevelIndex) {
      return false;
    }

    if (key) {
      if (this.options.allowedKeys && this.options.allowedKeys.length > 0) {
        if (!this.options.allowedKeys.includes(key)) {
          return false;
        }
      }

      if (this.options.blockedKeys && this.options.blockedKeys.includes(key)) {
        return false;
      }
    }

    return true;
  }

  private formatMessage(level: string, key: string, message: string): string {
    const prefix = this.options.prefix || '[Logger]';
    const keyPart = key ? `[${key}]` : '';

    return `${prefix}${keyPart} ${message}`;
  }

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

  child(key: string): Logger {
    return new Logger({
      ...this.options,
      prefix: `${this.options.prefix}[${key}]`
    });
  }

  getOptions(): LoggerOptions {
    return { ...this.options };
  }

  isDebugEnabled(): boolean {
    return this.shouldLog('debug');
  }

  isInfoEnabled(): boolean {
    return this.shouldLog('info');
  }

  isWarnEnabled(): boolean {
    return this.shouldLog('warn');
  }

  isErrorEnabled(): boolean {
    return this.shouldLog('error');
  }
}

let globalLogger: Logger | null = null;

/** Get or create the global logger; `options` update an existing one. */
export function getLogger(options?: LoggerOptions): Logger {
  if (!globalLogger) {
    globalLogger = new Logger(options);
  } else if (options) {
    globalLogger.updateOptions(options);
  }

  return globalLogger;
}

export function createLoggerFromOptions(options: { logging?: LoggerOptions }): Logger {
  const loggingOptions = options.logging || {};

  return new Logger(loggingOptions);
}

export function resetGlobalLogger() {
  globalLogger = null;
}

export default getLogger();
