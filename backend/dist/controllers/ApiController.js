"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ApiController = void 0;
class ApiController {
    constructor(fileService, scriptService, favoritesService, actionConfigService, logsService) {
        this.fileService = fileService;
        this.scriptService = scriptService;
        this.favoritesService = favoritesService;
        this.actionConfigService = actionConfigService;
        this.logsService = logsService;
    }
    async getDirectoryContents(req, res) {
        try {
            const relativePath = req.query.path || '';
            const contents = this.fileService.getDirectoryContents(relativePath);
            res.json(contents);
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error';
            res.status(500).json({ error: message });
        }
    }
    async runScript(req, res) {
        const startTime = Date.now();
        try {
            const { file, flags } = req.body;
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
        }
        catch (error) {
            const duration = Date.now() - startTime;
            const message = error instanceof Error ? error.message : 'Unknown error';
            // Log failed execution
            const { file, flags } = req.body;
            this.logsService.addLog(flags?.action || 'unknown', file || 'unknown', flags || {}, message, false, duration);
            res.status(500).json({ error: message });
        }
    }
    async getFavorites(req, res) {
        try {
            const favorites = this.favoritesService.getAllFavorites();
            res.json({ favorites });
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error';
            res.status(500).json({ error: message });
        }
    }
    async addFavorite(req, res) {
        try {
            const { path, name } = req.body;
            if (!path) {
                res.status(400).json({ error: 'Path is required' });
                return;
            }
            const favorite = this.favoritesService.addFavorite({ path, name });
            res.status(201).json(favorite);
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error';
            res.status(400).json({ error: message });
        }
    }
    async removeFavorite(req, res) {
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
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error';
            res.status(500).json({ error: message });
        }
    }
    async getActionConfigs(req, res) {
        try {
            const configs = this.actionConfigService.getAllActionConfigs();
            res.json({ actions: configs });
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error';
            res.status(500).json({ error: message });
        }
    }
    async getAvailableActions(req, res) {
        try {
            const actions = this.actionConfigService.getAvailableActions();
            res.json({ actions });
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error';
            res.status(500).json({ error: message });
        }
    }
    async validateActionFlags(req, res) {
        try {
            const { action, flags } = req.body;
            if (!action) {
                res.status(400).json({ error: 'Action is required' });
                return;
            }
            const validation = this.actionConfigService.validateFlags(action, flags || {});
            res.json(validation);
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error';
            res.status(500).json({ error: message });
        }
    }
    async getLogs(req, res) {
        try {
            const action = req.query.action;
            const logs = action ? this.logsService.getLogsByAction(action) : this.logsService.getAllLogs();
            res.json({ logs });
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error';
            res.status(500).json({ error: message });
        }
    }
    async clearLogs(req, res) {
        try {
            this.logsService.clearLogs();
            res.status(204).send();
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error';
            res.status(500).json({ error: message });
        }
    }
}
exports.ApiController = ApiController;
