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
exports.createApiRouter = createApiRouter;
const path = __importStar(require("path"));
const express_1 = require("express");
const ApiController_1 = require("../controllers/ApiController");
const AuthController_1 = require("../controllers/AuthController");
const FileService_1 = require("../services/FileService");
const ScriptService_1 = require("../services/ScriptService");
const FavoritesService_1 = require("../services/FavoritesService");
const ActionConfigService_1 = require("../services/ActionConfigService");
const LogsService_1 = require("../services/LogsService");
const AuthService_1 = require("../services/AuthService");
function createApiRouter() {
    const router = (0, express_1.Router)();
    const publicDir = path.join(__dirname, '../../public');
    const scriptPath = path.join(__dirname, '../../process.js');
    const dataDir = path.join(__dirname, '../../data');
    const configDir = path.join(__dirname, '../../config');
    const fileService = new FileService_1.FileService(publicDir);
    const scriptService = new ScriptService_1.ScriptService(scriptPath);
    const favoritesService = new FavoritesService_1.FavoritesService(dataDir);
    const actionConfigService = new ActionConfigService_1.ActionConfigService(configDir);
    const logsService = new LogsService_1.LogsService(dataDir);
    const authService = new AuthService_1.AuthService();
    const apiController = new ApiController_1.ApiController(fileService, scriptService, favoritesService, actionConfigService, logsService);
    const authController = new AuthController_1.AuthController(authService);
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
