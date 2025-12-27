import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'yaml';

export interface ActionFlag {
  name: string;
  type: 'string' | 'number' | 'boolean';
  label: string;
  description: string;
  required: boolean;
  default: any;
}

export interface ActionConfig {
  name: string;
  description: string;
  flags: ActionFlag[];
}

export class ActionConfigService {
  private configCache: Map<string, ActionConfig> = new Map();
  private configDir: string;

  constructor(configDir: string = path.join(__dirname, '../../config')) {
    this.configDir = configDir;
  }

  getActionConfig(action: string): ActionConfig | null {
    // Check cache first
    if (this.configCache.has(action)) {
      return this.configCache.get(action)!;
    }

    const configPath = path.join(this.configDir, `${action}.yml`);

    try {
      if (!fs.existsSync(configPath)) {
        console.warn(`Action config not found: ${configPath}`);
        return null;
      }

      const fileContent = fs.readFileSync(configPath, 'utf-8');
      const config = yaml.parse(fileContent) as ActionConfig;

      // Cache the config
      this.configCache.set(action, config);

      return config;
    } catch (error) {
      console.error(`Error loading action config for ${action}:`, error);
      return null;
    }
  }

  getAllActionConfigs(): { [action: string]: ActionConfig } {
    const configs: { [action: string]: ActionConfig } = {};

    try {
      const files = fs.readdirSync(this.configDir);
      const ymlFiles = files.filter(file => file.endsWith('.yml'));

      for (const file of ymlFiles) {
        const action = file.replace('.yml', '');
        const config = this.getActionConfig(action);
        if (config) {
          configs[action] = config;
        }
      }
    } catch (error) {
      console.error('Error loading all action configs:', error);
    }

    return configs;
  }

  getAvailableActions(): string[] {
    try {
      const files = fs.readdirSync(this.configDir);
      return files
        .filter(file => file.endsWith('.yml'))
        .map(file => file.replace('.yml', ''));
    } catch (error) {
      console.error('Error getting available actions:', error);
      return [];
    }
  }

  validateFlags(action: string, flags: any): { valid: boolean; errors: string[] } {
    const config = this.getActionConfig(action);
    if (!config) {
      return { valid: false, errors: [`Unknown action: ${action}`] };
    }

    const errors: string[] = [];

    for (const flag of config.flags) {
      const value = flags[flag.name];

      // Check required flags
      if (flag.required && (value === undefined || value === null || value === '')) {
        errors.push(`Required flag '${flag.name}' is missing`);
        continue;
      }

      // Type validation
      if (value !== undefined && value !== null) {
        switch (flag.type) {
          case 'number':
            if (typeof value !== 'number' && isNaN(Number(value))) {
              errors.push(`Flag '${flag.name}' must be a number`);
            }
            break;
          case 'boolean':
            if (typeof value !== 'boolean') {
              errors.push(`Flag '${flag.name}' must be a boolean`);
            }
            break;
          case 'string':
            if (typeof value !== 'string') {
              errors.push(`Flag '${flag.name}' must be a string`);
            }
            break;
        }
      }
    }

    return { valid: errors.length === 0, errors };
  }
}