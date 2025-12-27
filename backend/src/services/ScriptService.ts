import * as fs from 'fs';
import * as path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';
import { ScriptFlags } from '../models/types';

const execAsync = promisify(exec);

export class ScriptService {
  private readonly scriptPath: string;

  constructor(scriptPath: string) {
    this.scriptPath = scriptPath;
  }

  async runScript(filePath: string, flags: ScriptFlags): Promise<string> {
    const flagsJson = JSON.stringify(flags);
    const command = `node "${this.scriptPath}" "${filePath}" '${flagsJson}'`;

    try {
      const { stdout, stderr } = await execAsync(command, { cwd: path.dirname(this.scriptPath) });
      if (stderr) {
        throw new Error(stderr);
      }
      return stdout.trim();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      throw new Error(`Script execution failed: ${errorMessage}`);
    }
  }
}