import { ExecutionLog, ScriptFlags } from '../models/types';
import * as fs from 'fs';
import * as path from 'path';

export class LogsService {
  private logs: ExecutionLog[] = [];
  private readonly logsFilePath: string;

  constructor(dataDir: string = path.join(__dirname, '../../data')) {
    this.logsFilePath = path.join(dataDir, 'logs.json');
    this.loadLogs();
  }

  private loadLogs(): void {
    try {
      if (fs.existsSync(this.logsFilePath)) {
        const data = fs.readFileSync(this.logsFilePath, 'utf-8');
        this.logs = JSON.parse(data);
      }
    } catch (error) {
      console.error('Error loading logs:', error);
      this.logs = [];
    }
  }

  private saveLogs(): void {
    try {
      const dir = path.dirname(this.logsFilePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(this.logsFilePath, JSON.stringify(this.logs, null, 2));
    } catch (error) {
      console.error('Error saving logs:', error);
    }
  }

  addLog(action: string, file: string, flags: ScriptFlags, output: string, success: boolean, duration: number): ExecutionLog {
    const log: ExecutionLog = {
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

  getAllLogs(): ExecutionLog[] {
    return [...this.logs];
  }

  getLogsByAction(action: string): ExecutionLog[] {
    return this.logs.filter(log => log.action === action);
  }

  clearLogs(): void {
    this.logs = [];
    this.saveLogs();
  }
}