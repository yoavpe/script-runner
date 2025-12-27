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
exports.LogsService = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
class LogsService {
    constructor(dataDir = path.join(__dirname, '../../data')) {
        this.logs = [];
        this.logsFilePath = path.join(dataDir, 'logs.json');
        this.loadLogs();
    }
    loadLogs() {
        try {
            if (fs.existsSync(this.logsFilePath)) {
                const data = fs.readFileSync(this.logsFilePath, 'utf-8');
                this.logs = JSON.parse(data);
            }
        }
        catch (error) {
            console.error('Error loading logs:', error);
            this.logs = [];
        }
    }
    saveLogs() {
        try {
            const dir = path.dirname(this.logsFilePath);
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }
            fs.writeFileSync(this.logsFilePath, JSON.stringify(this.logs, null, 2));
        }
        catch (error) {
            console.error('Error saving logs:', error);
        }
    }
    addLog(action, file, flags, output, success, duration) {
        const log = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            timestamp: new Date().toISOString(),
            action,
            file,
            flags,
            output,
            success,
            duration
        };
        this.logs.unshift(log); // Add to beginning for most recent first
        // Keep only last 100 logs to prevent file from growing too large
        if (this.logs.length > 100) {
            this.logs = this.logs.slice(0, 100);
        }
        this.saveLogs();
        return log;
    }
    getAllLogs() {
        return [...this.logs];
    }
    getLogsByAction(action) {
        return this.logs.filter(log => log.action === action);
    }
    clearLogs() {
        this.logs = [];
        this.saveLogs();
    }
}
exports.LogsService = LogsService;
