import React, { useState, useEffect } from 'react';
import { ApiService } from '../services/ApiService';
import { DirectoryContent, FileInfo } from '../types';
import { Modal, List, Button } from './index';
import './FileBrowser.css';

interface FileBrowserProps {
  onFileSelect: (filePath: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

interface FileBrowserItem extends FileInfo {
  id: string;
  fullPath: string;
}

interface FavoriteItem {
  id: string;
  path: string;
  name: string;
  addedAt: string;
}

export const FileBrowser: React.FC<FileBrowserProps> = ({ onFileSelect, isOpen, onClose }) => {
  const [currentPath, setCurrentPath] = useState('');
  const [contents, setContents] = useState<DirectoryContent | null>(null);
  const [loading, setLoading] = useState(false);
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [showFavorites, setShowFavorites] = useState(false);
  const [favoritesLoading, setFavoritesLoading] = useState(false);
  const apiService = new ApiService();

  // Load favorites from API when component mounts or when modal opens
  useEffect(() => {
    if (isOpen) {
      loadFavorites();
    }
  }, [isOpen]);

  // Save favorites to localStorage whenever favorites change (for offline fallback)
  useEffect(() => {
    localStorage.setItem('fileBrowserFavorites', JSON.stringify(favorites));
  }, [favorites]);

  const loadFavorites = async () => {
    setFavoritesLoading(true);
    try {
      const response = await apiService.getFavorites();
      setFavorites(response.favorites);
    } catch (error) {
      console.error('Error loading favorites:', error);
      // Fallback to localStorage if API fails
      const savedFavorites = localStorage.getItem('fileBrowserFavorites');
      if (savedFavorites) {
        try {
          setFavorites(JSON.parse(savedFavorites));
        } catch (localError) {
          console.error('Error loading local favorites:', localError);
        }
      }
    } finally {
      setFavoritesLoading(false);
    }
  };

  const isFavorited = (path: string) => {
    return favorites.some(fav => fav.path === path);
  };

  const addToFavorites = async (path: string, name: string) => {
    if (!isFavorited(path)) {
      try {
        const newFavorite = await apiService.addFavorite({ path, name: name || path.split('/').pop() || 'Root' });
        setFavorites(prev => [...prev, newFavorite]);
      } catch (error) {
        console.error('Error adding favorite:', error);
        // Fallback: add locally if API fails
        const localFavorite: FavoriteItem = {
          id: Date.now().toString(36) + Math.random().toString(36).substr(2),
          path,
          name: name || path.split('/').pop() || 'Root',
          addedAt: new Date().toISOString()
        };
        setFavorites(prev => [...prev, localFavorite]);
      }
    }
  };

  const removeFromFavorites = async (id: string) => {
    try {
      await apiService.removeFavorite(id);
      setFavorites(prev => prev.filter(fav => fav.id !== id));
    } catch (error) {
      console.error('Error removing favorite:', error);
      // Fallback: remove locally if API fails
      setFavorites(prev => prev.filter(fav => fav.id !== id));
    }
  };

  const toggleFavorite = (path: string, name: string) => {
    const existingFavorite = favorites.find(fav => fav.path === path);
    if (existingFavorite) {
      removeFromFavorites(existingFavorite.id);
    } else {
      addToFavorites(path, name);
    }
  };

  const loadDirectory = async (path: string) => {
    setLoading(true);
    try {
      const data = await apiService.getDirectoryContents(path);
      setContents(data);
      setCurrentPath(data.currentPath);
    } catch (error) {
      console.error('Error loading directory:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadDirectory(currentPath);
    }
  }, [isOpen, currentPath]);

  const handleItemClick = (item: FileBrowserItem) => {
    if (item.type === 'directory') {
      const newPath = currentPath ? `${currentPath}/${item.name}` : item.name;
      loadDirectory(newPath);
    } else {
      const filePath = currentPath ? `${currentPath}/${item.name}` : item.name;
      onFileSelect(filePath);
      onClose();
    }
  };

  const handleFavoriteClick = (item: FileBrowserItem, e: React.MouseEvent) => {
    e.stopPropagation();
    const itemPath = item.fullPath;
    const itemName = item.name;
    toggleFavorite(itemPath, itemName);
  };

  const handleFavoriteNavigate = (favorite: FavoriteItem) => {
    loadDirectory(favorite.path);
    setShowFavorites(false);
  };

  const handleBack = () => {
    const pathParts = currentPath.split('/').filter(p => p);
    pathParts.pop();
    const newPath = pathParts.join('/');
    loadDirectory(newPath);
  };

  const handleBreadcrumbClick = (index: number) => {
    const pathParts = currentPath.split('/').filter(p => p);
    const newPath = pathParts.slice(0, index + 1).join('/');
    loadDirectory(newPath);
  };

  const renderBreadcrumbs = () => {
    const pathParts = currentPath.split('/').filter(p => p);
    return (
      <div className="breadcrumbs">
        <span
          className="breadcrumb-item"
          onClick={() => loadDirectory('')}
        >
          🏠 Root
        </span>
        {pathParts.map((part, index) => (
          <React.Fragment key={index}>
            <span className="breadcrumb-separator">/</span>
            <span
              className="breadcrumb-item"
              onClick={() => handleBreadcrumbClick(index)}
            >
              {part}
            </span>
          </React.Fragment>
        ))}
      </div>
    );
  };

  const renderItem = (item: FileBrowserItem) => (
    <div className="item-content">
      <div className="item-icon">
        {item.type === 'directory' ? (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M10 4H4C2.9 4 2.01 4.9 2.01 6L2 18C2 19.1 2.89 20 3.99 20H20C21.1 20 22 19.1 22 18V8C22 6.9 21.1 6 20 6H12L10 4Z" fill="#667eea"/>
          </svg>
        ) : (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z" fill="#764ba2"/>
          </svg>
        )}
      </div>
      <div className="item-details">
        <div className="item-name">{item.name}</div>
        <div className="item-meta">
          {item.type === 'file' && (
            <span className="item-size">{(item.size / 1024).toFixed(1)} KB</span>
          )}
          <span className="item-date">{new Date(item.modified).toLocaleDateString()}</span>
        </div>
      </div>
      {item.type === 'directory' && (
        <button
          className={`favorite-btn ${isFavorited(item.fullPath) ? 'favorited' : ''}`}
          onClick={(e) => handleFavoriteClick(item, e)}
          title={isFavorited(item.fullPath) ? 'Remove from favorites' : 'Add to favorites'}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="currentColor"/>
          </svg>
        </button>
      )}
    </div>
  );

  const renderFavoriteItem = (favorite: FavoriteItem) => (
    <div className="favorite-item-content">
      <div className="favorite-icon">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M10 4H4C2.9 4 2.01 4.9 2.01 6L2 18C2 19.1 2.89 20 3.99 20H20C21.1 20 22 19.1 22 18V8C22 6.9 21.1 6 20 6H12L10 4Z" fill="#667eea"/>
        </svg>
      </div>
      <div className="favorite-details">
        <div className="favorite-name">{favorite.name}</div>
        <div className="favorite-path">{favorite.path || 'Root'}</div>
      </div>
      <button
        className="remove-favorite-btn"
        onClick={(e) => {
          e.stopPropagation();
          removeFromFavorites(favorite.id);
        }}
        title="Remove favorite"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" fill="currentColor"/>
        </svg>
      </button>
    </div>
  );

  const allItems: FileBrowserItem[] = contents ? [
    ...contents.directories.map(dir => ({
      ...dir,
      id: `dir-${dir.name}`,
      fullPath: currentPath ? `${currentPath}/${dir.name}` : dir.name
    })),
    ...contents.files.map(file => ({
      ...file,
      id: `file-${file.name}`,
      fullPath: currentPath ? `${currentPath}/${file.name}` : file.name
    }))
  ] : [];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Select File"
    >
      <div className="file-browser">
        <div className="browser-header">
          <Button onClick={handleBack} disabled={!currentPath} variant="secondary">
            ← Back
          </Button>
          <div className="path-container">
            {renderBreadcrumbs()}
          </div>
          <Button
            onClick={() => setShowFavorites(!showFavorites)}
            variant={showFavorites ? "primary" : "secondary"}
          >
            ⭐ Favorites ({favorites.length})
          </Button>
        </div>
        <div className="browser-content">
          {showFavorites ? (
            <div className="favorites-section">
              <h3>Your Favorite Locations</h3>
              {favorites.length === 0 ? (
                <div className="no-favorites">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="#ddd"/>
                  </svg>
                  <p>No favorites yet. Click the heart icon on directories to add them here!</p>
                </div>
              ) : (
                <List
                  items={favorites.map(fav => ({ ...fav, id: fav.id, type: 'favorite' }))}
                  onItemClick={handleFavoriteNavigate}
                  renderItem={renderFavoriteItem}
                  loading={favoritesLoading}
                  emptyMessage=""
                />
              )}
            </div>
          ) : (
            <List
              items={allItems}
              onItemClick={handleItemClick}
              renderItem={renderItem}
              loading={loading}
              emptyMessage="No files or directories found"
            />
          )}
        </div>
      </div>
    </Modal>
  );
};