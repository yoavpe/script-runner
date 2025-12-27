import * as path from 'path';
import { Router } from 'express';
import { ApiController } from '../controllers/ApiController';
import { AuthController } from '../controllers/AuthController';
import { FileService } from '../services/FileService';
import { ScriptService } from '../services/ScriptService';
import { FavoritesService } from '../services/FavoritesService';
import { ActionConfigService } from '../services/ActionConfigService';
import { LogsService } from '../services/LogsService';
import { AuthService } from '../services/AuthService';

export function createApiRouter(): Router {
  const router = Router();

  const publicDir = path.join(__dirname, '../../public');
  const scriptPath = path.join(__dirname, '../../process.js');
  const dataDir = path.join(__dirname, '../../data');
  const configDir = path.join(__dirname, '../../config');

  const fileService = new FileService(publicDir);
  const scriptService = new ScriptService(scriptPath);
  const favoritesService = new FavoritesService(dataDir);
  const actionConfigService = new ActionConfigService(configDir);
  const logsService = new LogsService(dataDir);
  const authService = new AuthService();
  const apiController = new ApiController(fileService, scriptService, favoritesService, actionConfigService, logsService);
  const authController = new AuthController(authService);

  router.get('/browse', apiController.getDirectoryContents.bind(apiController));
  router.post('/run', apiController.runScript.bind(apiController));

  // Favorites routes
  router.get('/favorites', apiController.getFavorites.bind(apiController));
  router.post('/favorites', apiController.addFavorite.bind(apiController));
  router.delete('/favorites/:id', apiController.removeFavorite.bind(apiController));

  // Action configuration routes
  router.get('/actions', apiController.getActionConfigs.bind(apiController));
  router.get('/actions/available', apiController.getAvailableActions.bind(apiController));
  router.post('/actions/validate', apiController.validateActionFlags.bind(apiController));

  // Logs routes
  router.get('/logs', apiController.getLogs.bind(apiController));
  router.delete('/logs', apiController.clearLogs.bind(apiController));

  // Auth routes
  router.post('/auth/login', authController.login.bind(authController));
  router.post('/auth/logout', authController.logout.bind(authController));
  router.get('/auth/verify', authController.verify.bind(authController));

  return router;
}