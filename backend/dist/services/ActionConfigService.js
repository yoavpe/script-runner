"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.ActionConfigService = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const yaml = __importStar(require("yaml"));
class ActionConfigService {
    constructor(configDir = path.join(__dirname, '../../config')) {
        this.configCache = new Map();
        this.configDir = configDir;
    }
    getActionConfig(action) {
        // Check cache first
        if (this.configCache.has(action)) {
            return this.configCache.get(action);
        }
        const configPath = path.join(this.configDir, `${action}.yml`);
        try {
            if (!fs.existsSync(configPath)) {
                console.warn(`Action config not found: ${configPath}`);
                return null;
            }
            const fileContent = fs.readFileSync(configPath, 'utf-8');
            const config = yaml.parse(fileContent);
            // Cache the config
            this.configCache.set(action, config);
            return config;
        }
        catch (error) {
            console.error(`Error loading action config for ${action}:`, error);
            return null;
        }
    }
    getAllActionConfigs() {
        const configs = {};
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
        }
        catch (error) {
            console.error('Error loading all action configs:', error);
        }
        return configs;
    }
    getAvailableActions() {
        try {
            const files = fs.readdirSync(this.configDir);
            return files
                .filter(file => file.endsWith('.yml'))
                .map(file => file.replace('.yml', ''));
        }
        catch (error) {
            console.error('Error getting available actions:', error);
            return [];
        }
    }
    validateFlags(action, flags) {
        const config = this.getActionConfig(action);
        if (!config) {
            return { valid: false, errors: [`Unknown action: ${action}`] };
        }
        const errors = [];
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
exports.ActionConfigService = ActionConfigService;
