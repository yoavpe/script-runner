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
exports.FavoritesService = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
class FavoritesService {
    constructor(dataDir = path.join(__dirname, '../../data')) {
        this.favoritesFile = path.join(dataDir, 'favorites.json');
        // Ensure data directory exists
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }
        // Initialize favorites file if it doesn't exist
        if (!fs.existsSync(this.favoritesFile)) {
            this.saveFavorites([]);
        }
    }
    loadFavorites() {
        try {
            const data = fs.readFileSync(this.favoritesFile, 'utf-8');
            return JSON.parse(data);
        }
        catch (error) {
            console.error('Error loading favorites:', error);
            return [];
        }
    }
    saveFavorites(favorites) {
        try {
            fs.writeFileSync(this.favoritesFile, JSON.stringify(favorites, null, 2));
        }
        catch (error) {
            console.error('Error saving favorites:', error);
            throw new Error('Failed to save favorites');
        }
    }
    getAllFavorites() {
        return this.loadFavorites();
    }
    addFavorite(request) {
        const favorites = this.loadFavorites();
        // Check if favorite already exists
        const existing = favorites.find(fav => fav.path === request.path);
        if (existing) {
            throw new Error('Favorite already exists');
        }
        const newFavorite = {
            id: this.generateId(),
            path: request.path,
            name: request.name,
            addedAt: new Date().toISOString()
        };
        favorites.push(newFavorite);
        this.saveFavorites(favorites);
        return newFavorite;
    }
    removeFavorite(id) {
        const favorites = this.loadFavorites();
        const initialLength = favorites.length;
        const filteredFavorites = favorites.filter(fav => fav.id !== id);
        if (filteredFavorites.length === initialLength) {
            return false; // Favorite not found
        }
        this.saveFavorites(filteredFavorites);
        return true;
    }
    getFavoriteById(id) {
        const favorites = this.loadFavorites();
        return favorites.find(fav => fav.id === id) || null;
    }
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
}
exports.FavoritesService = FavoritesService;
