import * as fs from 'fs';
import * as path from 'path';
import { FavoriteItem, CreateFavoriteRequest } from '../models/types';

export class FavoritesService {
  private favoritesFile: string;

  constructor(dataDir: string = path.join(__dirname, '../../data')) {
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

  private loadFavorites(): FavoriteItem[] {
    try {
      const data = fs.readFileSync(this.favoritesFile, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      console.error('Error loading favorites:', error);
      return [];
    }
  }

  private saveFavorites(favorites: FavoriteItem[]): void {
    try {
      fs.writeFileSync(this.favoritesFile, JSON.stringify(favorites, null, 2));
    } catch (error) {
      console.error('Error saving favorites:', error);
      throw new Error('Failed to save favorites');
    }
  }

  getAllFavorites(): FavoriteItem[] {
    return this.loadFavorites();
  }

  addFavorite(request: CreateFavoriteRequest): FavoriteItem {
    const favorites = this.loadFavorites();

    // Check if favorite already exists
    const existing = favorites.find(fav => fav.path === request.path);
    if (existing) {
      throw new Error('Favorite already exists');
    }

    const newFavorite: FavoriteItem = {
      id: this.generateId(),
      path: request.path,
      name: request.name,
      addedAt: new Date().toISOString()
    };

    favorites.push(newFavorite);
    this.saveFavorites(favorites);

    return newFavorite;
  }

  removeFavorite(id: string): boolean {
    const favorites = this.loadFavorites();
    const initialLength = favorites.length;

    const filteredFavorites = favorites.filter(fav => fav.id !== id);

    if (filteredFavorites.length === initialLength) {
      return false; // Favorite not found
    }

    this.saveFavorites(filteredFavorites);
    return true;
  }

  getFavoriteById(id: string): FavoriteItem | null {
    const favorites = this.loadFavorites();
    return favorites.find(fav => fav.id === id) || null;
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}