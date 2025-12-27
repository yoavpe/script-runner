import React from 'react';
import './List.css';

interface ListItem {
  id: string;
  name: string;
  type: string;
  [key: string]: any;
}

interface ListProps<T extends ListItem> {
  items: T[];
  onItemClick: (item: T) => void;
  renderItem: (item: T) => React.ReactNode;
  loading?: boolean;
  emptyMessage?: string;
}

export const List = <T extends ListItem>({
  items,
  onItemClick,
  renderItem,
  loading = false,
  emptyMessage = 'No items found'
}: ListProps<T>) => {
  if (loading) {
    return (
      <div className="list-loading">
        <div className="loading-spinner"></div>
        <span>Loading...</span>
      </div>
    );
  }

  if (items.length === 0) {
    return <div className="list-empty">{emptyMessage}</div>;
  }

  return (
    <div className="list">
      {items.map(item => (
        <div
          key={item.id}
          className={`list-item ${item.type}`}
          onClick={() => onItemClick(item)}
        >
          {renderItem(item)}
        </div>
      ))}
    </div>
  );
};