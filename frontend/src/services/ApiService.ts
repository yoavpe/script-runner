import { DirectoryContent, ScriptFlags, RunScriptResponse, FavoriteItem, CreateFavoriteRequest, FavoritesResponse, ActionConfigsResponse, AvailableActionsResponse, FlagValidationResponse, LogsResponse } from '../types';

export class ApiService {
  private readonly baseUrl: string;

  constructor(baseUrl: string = '') {
    this.baseUrl = baseUrl;
  }

  async getDirectoryContents(path: string = ''): Promise<DirectoryContent> {
    const response = await fetch(`${this.baseUrl}/api/browse?path=${encodeURIComponent(path)}`);
    if (!response.ok) {
      throw new Error('Failed to fetch directory contents');
    }
    return response.json();
  }

  async runScript(file: string, flags: ScriptFlags): Promise<RunScriptResponse> {
    const response = await fetch(`${this.baseUrl}/api/run`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ file, flags })
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to run script');
    }
    return response.json();
  }

  async getFavorites(): Promise<FavoritesResponse> {
    const response = await fetch(`${this.baseUrl}/api/favorites`);
    if (!response.ok) {
      throw new Error('Failed to fetch favorites');
    }
    return response.json();
  }

  async addFavorite(favorite: CreateFavoriteRequest): Promise<FavoriteItem> {
    const response = await fetch(`${this.baseUrl}/api/favorites`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(favorite)
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to add favorite');
    }
    return response.json();
  }

  async removeFavorite(id: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/api/favorites/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to remove favorite');
    }
  }

  async getActionConfigs(): Promise<ActionConfigsResponse> {
    const response = await fetch(`${this.baseUrl}/api/actions`);
    if (!response.ok) {
      throw new Error('Failed to fetch action configurations');
    }
    return response.json();
  }

  async getAvailableActions(): Promise<AvailableActionsResponse> {
    const response = await fetch(`${this.baseUrl}/api/actions/available`);
    if (!response.ok) {
      throw new Error('Failed to fetch available actions');
    }
    return response.json();
  }

  async validateActionFlags(action: string, flags: any): Promise<FlagValidationResponse> {
    const response = await fetch(`${this.baseUrl}/api/actions/validate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ action, flags })
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to validate flags');
    }
    return response.json();
  }

  async getLogs(action?: string): Promise<LogsResponse> {
    const url = action ? `${this.baseUrl}/api/logs?action=${encodeURIComponent(action)}` : `${this.baseUrl}/api/logs`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Failed to fetch logs');
    }
    return response.json();
  }

  async clearLogs(): Promise<void> {
    const response = await fetch(`${this.baseUrl}/api/logs`, {
      method: 'DELETE'
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to clear logs');
    }
  }
}