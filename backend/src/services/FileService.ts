import * as fs from 'fs';
import * as path from 'path';
import { FileInfo, DirectoryContent } from '../models/types';

export class FileService {
  private readonly publicDir: string;

  constructor(publicDir: string) {
    this.publicDir = publicDir;
  }

  getDirectoryContents(relativePath: string = ''): DirectoryContent {
    const currentDir = path.join(this.publicDir, relativePath);

    if (!currentDir.startsWith(this.publicDir)) {
      throw new Error('Invalid path');
    }

    const items = fs.readdirSync(currentDir, { withFileTypes: true });
    const directories: FileInfo[] = [];
    const files: FileInfo[] = [];

    items.forEach(item => {
      const itemPath = path.join(currentDir, item.name);
      const stats = fs.statSync(itemPath);
      const info: FileInfo = {
        name: item.name,
        size: stats.size,
        modified: stats.mtime.toISOString(),
        type: item.isDirectory() ? 'directory' : 'file'
      };

      if (item.isDirectory()) {
        directories.push(info);
      } else if (item.isFile()) {
        files.push(info);
      }
    });

    return {
      currentPath: relativePath,
      directories,
      files
    };
  }

  getFilePath(relativePath: string): string {
    const filePath = path.join(this.publicDir, relativePath);
    if (!filePath.startsWith(this.publicDir)) {
      throw new Error('Invalid path');
    }
    return filePath;
  }

  fileExists(relativePath: string): boolean {
    try {
      const filePath = this.getFilePath(relativePath);
      return fs.existsSync(filePath) && fs.statSync(filePath).isFile();
    } catch {
      return false;
    }
  }
}