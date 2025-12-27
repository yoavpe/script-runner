export interface FileInfo {
  name: string;
  size: number;
  modified: string;
  type: 'directory' | 'file';
}

export interface DirectoryContent {
  currentPath: string;
  directories: FileInfo[];
  files: FileInfo[];
}

export interface ScriptFlags {
  action?: string;
  maxLines?: number;
  search?: string;
  replace?: string;
  ignoreCase?: boolean;
  trimLines?: boolean;
}

export interface RunScriptResponse {
  output: string;
}

export interface FavoriteItem {
  id: string;
  path: string;
  name: string;
  addedAt: string;
}

export interface CreateFavoriteRequest {
  path: string;
  name: string;
}

export interface FavoritesResponse {
  favorites: FavoriteItem[];
}

export interface ActionFlag {
  name: string;
  type: 'string' | 'number' | 'boolean';
  label: string;
  description: string;
  required: boolean;
  default: any;
}

export interface ActionConfig {
  name: string;
  description: string;
  flags: ActionFlag[];
}

export interface ActionConfigsResponse {
  actions: { [action: string]: ActionConfig };
}

export interface AvailableActionsResponse {
  actions: string[];
}

export interface FlagValidationResponse {
  valid: boolean;
  errors: string[];
}

export interface ExecutionLog {
  id: string;
  timestamp: string;
  action: string;
  file: string;
  flags: ScriptFlags;
  output: string;
  success: boolean;
  duration: number;
}

export interface LogsResponse {
  logs: ExecutionLog[];
}