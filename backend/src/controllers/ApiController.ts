import { Request, Response } from 'express';
import { FileService } from '../services/FileService';
import { ScriptService } from '../services/ScriptService';
import { FavoritesService } from '../services/FavoritesService';
import { ActionConfigService } from '../services/ActionConfigService';
import { LogsService } from '../services/LogsService';
import { RunScriptRequest, CreateFavoriteRequest } from '../models/types';

export class ApiController {
  constructor(
    private fileService: FileService,
    private scriptService: ScriptService,
    private favoritesService: FavoritesService,
    private actionConfigService: ActionConfigService,
    private logsService: LogsService
  ) {}

  async getDirectoryContents(req: Request, res: Response): Promise<void> {
    try {
      const relativePath = req.query.path as string || '';
      const contents = this.fileService.getDirectoryContents(relativePath);
      res.json(contents);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  }

  async runScript(req: Request, res: Response): Promise<void> {
    const startTime = Date.now();

    try {
      const { file, flags }: RunScriptRequest = req.body;

      if (!file || !flags) {
        res.status(400).json({ error: 'File and flags are required' });
        return;
      }

      if (!this.fileService.fileExists(file)) {
        res.status(400).json({ error: 'File does not exist' });
        return;
      }

      const filePath = this.fileService.getFilePath(file);
      const output = await this.scriptService.runScript(filePath, flags);
      const duration = Date.now() - startTime;

      // Log successful execution
      this.logsService.addLog(flags.action || 'unknown', file, flags, output, true, duration);

      res.json({ output });
    } catch (error) {
      const duration = Date.now() - startTime;
      const message = error instanceof Error ? error.message : 'Unknown error';

      // Log failed execution
      const { file, flags }: RunScriptRequest = req.body;
      this.logsService.addLog(flags?.action || 'unknown', file || 'unknown', flags || {}, message, false, duration);

      res.status(500).json({ error: message });
    }
  }

  async getFavorites(req: Request, res: Response): Promise<void> {
    try {
      const favorites = this.favoritesService.getAllFavorites();
      res.json({ favorites });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  }

  async addFavorite(req: Request, res: Response): Promise<void> {
    try {
      const { path, name }: CreateFavoriteRequest = req.body;

      if (!path) {
        res.status(400).json({ error: 'Path is required' });
        return;
      }

      const favorite = this.favoritesService.addFavorite({ path, name });
      res.status(201).json(favorite);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(400).json({ error: message });
    }
  }

  async removeFavorite(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      if (!id) {
        res.status(400).json({ error: 'Favorite ID is required' });
        return;
      }

      const removed = this.favoritesService.removeFavorite(id);

      if (!removed) {
        res.status(404).json({ error: 'Favorite not found' });
        return;
      }

      res.status(204).send();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  }

  async getActionConfigs(req: Request, res: Response): Promise<void> {
    try {
      const configs = this.actionConfigService.getAllActionConfigs();
      res.json({ actions: configs });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  }

  async getAvailableActions(req: Request, res: Response): Promise<void> {
    try {
      const actions = this.actionConfigService.getAvailableActions();
      res.json({ actions });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  }

  async validateActionFlags(req: Request, res: Response): Promise<void> {
    try {
      const { action, flags } = req.body;

      if (!action) {
        res.status(400).json({ error: 'Action is required' });
        return;
      }

      const validation = this.actionConfigService.validateFlags(action, flags || {});
      res.json(validation);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  }

  async getLogs(req: Request, res: Response): Promise<void> {
    try {
      const action = req.query.action as string;
      const logs = action ? this.logsService.getLogsByAction(action) : this.logsService.getAllLogs();
      res.json({ logs });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  }

  async clearLogs(req: Request, res: Response): Promise<void> {
    try {
      this.logsService.clearLogs();
      res.status(204).send();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  }
}