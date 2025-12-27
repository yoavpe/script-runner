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
exports.FileService = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
class FileService {
    constructor(publicDir) {
        this.publicDir = publicDir;
    }
    getDirectoryContents(relativePath = '') {
        const currentDir = path.join(this.publicDir, relativePath);
        if (!currentDir.startsWith(this.publicDir)) {
            throw new Error('Invalid path');
        }
        const items = fs.readdirSync(currentDir, { withFileTypes: true });
        const directories = [];
        const files = [];
        items.forEach(item => {
            const itemPath = path.join(currentDir, item.name);
            const stats = fs.statSync(itemPath);
            const info = {
                name: item.name,
                size: stats.size,
                modified: stats.mtime.toISOString(),
                type: item.isDirectory() ? 'directory' : 'file'
            };
            if (item.isDirectory()) {
                directories.push(info);
            }
            else if (item.isFile()) {
                files.push(info);
            }
        });
        return {
            currentPath: relativePath,
            directories,
            files
        };
    }
    getFilePath(relativePath) {
        const filePath = path.join(this.publicDir, relativePath);
        if (!filePath.startsWith(this.publicDir)) {
            throw new Error('Invalid path');
        }
        return filePath;
    }
    fileExists(relativePath) {
        try {
            const filePath = this.getFilePath(relativePath);
            return fs.existsSync(filePath) && fs.statSync(filePath).isFile();
        }
        catch {
            return false;
        }
    }
}
exports.FileService = FileService;
