/**
 * Configuration Management
 * Handles loading, validation, and merging of plugin configuration
 */

import * as fs from 'fs-extra';
import * as path from 'path';
import { WhatsAppPluginConfig } from '../types';

export interface ConfigOptions {
  configPath?: string;
  envPrefix?: string;
}

export class ConfigManager {
  private config: WhatsAppPluginConfig;
  private configPath: string;
  private envPrefix: string;

  constructor(options: ConfigOptions = {}) {
    this.configPath = options.configPath || path.join(process.cwd(), 'config', 'default.json');
    this.envPrefix = options.envPrefix || 'WHATSAPP_';
    this.config = this.getDefaultConfig();
  }

  /**
   * Get default configuration
   */
  private getDefaultConfig(): WhatsAppPluginConfig {
    return {
      sessionName: 'cowork-whatsapp-session',
      authStrategy: 'local',
      dataPath: path.join(process.cwd(), '.whatsapp-session'),
      puppeteerOptions: {
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--single-process',
          '--disable-gpu'
        ]
      },
      autoReconnect: true,
      reconnectInterval: 30000
    };
  }

  /**
   * Load configuration from file
   */
  async load(): Promise<WhatsAppPluginConfig> {
    try {
      if (await fs.pathExists(this.configPath)) {
        const fileConfig = await fs.readJson(this.configPath);
        this.config = this.mergeConfig(this.config, fileConfig);
      }
    } catch (error) {
      console.warn(`Failed to load config from ${this.configPath}:`, error);
    }

    // Override with environment variables
    this.config = this.applyEnvOverrides(this.config);

    return this.config;
  }

  /**
   * Get current configuration
   */
  getConfig(): WhatsAppPluginConfig {
    return { ...this.config };
  }

  /**
   * Get a specific config value
   */
  get<K extends keyof WhatsAppPluginConfig>(key: K): WhatsAppPluginConfig[K] {
    return this.config[key];
  }

  /**
   * Set a config value
   */
  set<K extends keyof WhatsAppPluginConfig>(key: K, value: WhatsAppPluginConfig[K]): void {
    this.config[key] = value;
  }

  /**
   * Save configuration to file
   */
  async save(configPath?: string): Promise<void> {
    const savePath = configPath || this.configPath;
    await fs.ensureDir(path.dirname(savePath));
    await fs.writeJson(savePath, this.config, { spaces: 2 });
  }

  /**
   * Merge two config objects (deep merge)
   */
  private mergeConfig(base: WhatsAppPluginConfig, override: Partial<WhatsAppPluginConfig>): WhatsAppPluginConfig {
    const result = { ...base };

    for (const key of Object.keys(override) as (keyof WhatsAppPluginConfig)[]) {
      const baseValue = base[key];
      const overrideValue = override[key];

      if (
        baseValue &&
        overrideValue &&
        typeof baseValue === 'object' &&
        typeof overrideValue === 'object' &&
        !Array.isArray(baseValue) &&
        !Array.isArray(overrideValue)
      ) {
        (result as any)[key] = this.mergeConfig(baseValue as any, overrideValue as any);
      } else if (overrideValue !== undefined) {
        (result as any)[key] = overrideValue;
      }
    }

    return result;
  }

  /**
   * Apply environment variable overrides
   * Convention: WHATSAPP_SESSION_NAME, WHATSAPP_PUPPETEER_OPTIONS_HEADLESS, etc.
   */
  private applyEnvOverrides(config: WhatsAppPluginConfig): WhatsAppPluginConfig {
    const result = { ...config };

    // Map of env vars to config paths
    const envMappings: Record<string, string> = {
      [`${this.envPrefix}SESSION_NAME`]: 'sessionName',
      [`${this.envPrefix}AUTH_STRATEGY`]: 'authStrategy',
      [`${this.envPrefix}DATA_PATH`]: 'dataPath',
      [`${this.envPrefix}WEBHOOK_URL`]: 'webhookUrl',
      [`${this.envPrefix}WEBHOOK_SECRET`]: 'webhookSecret',
      [`${this.envPrefix}AUTO_RECONNECT`]: 'autoReconnect',
      [`${this.envPrefix}RECONNECT_INTERVAL`]: 'reconnectInterval',
      [`${this.envPrefix}PUPPETEER_HEADLESS`]: 'puppeteerOptions.headless'
    };

    for (const [envVar, configPath] of Object.entries(envMappings)) {
      const value = process.env[envVar];
      if (value !== undefined) {
        this.setNestedValue(result, configPath, this.parseEnvValue(value));
      }
    }

    // Handle puppeteer args from env (comma-separated)
    const puppeteerArgs = process.env[`${this.envPrefix}PUPPETEER_ARGS`];
    if (puppeteerArgs) {
      result.puppeteerOptions = {
        ...result.puppeteerOptions,
        args: puppeteerArgs.split(',').map(arg => arg.trim())
      };
    }

    return result;
  }

  /**
   * Set a nested value in an object using dot notation
   */
  private setNestedValue(obj: any, path: string, value: any): void {
    const keys = path.split('.');
    let current = obj;

    for (let i = 0; i < keys.length - 1; i++) {
      const key = keys[i];
      if (!(key in current) || typeof current[key] !== 'object') {
        current[key] = {};
      }
      current = current[key];
    }

    current[keys[keys.length - 1]] = value;
  }

  /**
   * Parse environment variable value to appropriate type
   */
  private parseEnvValue(value: string): any {
    // Boolean
    if (value.toLowerCase() === 'true') return true;
    if (value.toLowerCase() === 'false') return false;

    // Number
    if (!isNaN(Number(value)) && value !== '') return Number(value);

    // JSON
    if ((value.startsWith('{') && value.endsWith('}')) ||
        (value.startsWith('[') && value.endsWith(']'))) {
      try {
        return JSON.parse(value);
      } catch {
        // Fall through to string
      }
    }

    // String
    return value;
  }

  /**
   * Validate configuration
   */
  validate(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!this.config.sessionName || typeof this.config.sessionName !== 'string') {
      errors.push('sessionName must be a non-empty string');
    }

    if (this.config.authStrategy && !['local', 'remote'].includes(this.config.authStrategy)) {
      errors.push('authStrategy must be "local" or "remote"');
    }

    if (this.config.dataPath && typeof this.config.dataPath !== 'string') {
      errors.push('dataPath must be a string');
    }

    if (this.config.puppeteerOptions) {
      if (typeof this.config.puppeteerOptions.headless !== 'boolean') {
        errors.push('puppeteerOptions.headless must be a boolean');
      }
      if (this.config.puppeteerOptions.args && !Array.isArray(this.config.puppeteerOptions.args)) {
        errors.push('puppeteerOptions.args must be an array');
      }
    }

    if (this.config.webhookUrl && typeof this.config.webhookUrl !== 'string') {
      errors.push('webhookUrl must be a string');
    }

    if (this.config.reconnectInterval !== undefined &&
        (typeof this.config.reconnectInterval !== 'number' || this.config.reconnectInterval < 1000)) {
      errors.push('reconnectInterval must be a number >= 1000');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}

/**
 * Create a config manager with default options
 */
export function createConfigManager(options?: ConfigOptions): ConfigManager {
  return new ConfigManager(options);
}

export default ConfigManager;