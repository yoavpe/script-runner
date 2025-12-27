import React, { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { ApiService } from '../services/ApiService';
import { ExecutionLog } from '../types';
import './LogsPanel.css';

interface LogsPanelProps {
  apiService: ApiService;
}

export interface LogsPanelRef {
  refreshLogs: () => void;
}

const LogsPanel = forwardRef<LogsPanelRef, LogsPanelProps>(({ apiService }, ref) => {
  const [logs, setLogs] = useState<ExecutionLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterAction, setFilterAction] = useState<string>('');
  const [minimizedLogs, setMinimizedLogs] = useState<Set<string>>(new Set()); // Start with empty set - all logs minimized by default

  useEffect(() => {
    loadLogs();
  }, []);

  useImperativeHandle(ref, () => ({
    refreshLogs: loadLogs
  }));

  const loadLogs = async () => {
    setLoading(true);
    try {
      const response = await apiService.getLogs(filterAction || undefined);
      setLogs(response.logs);
      // Minimize all logs by default
      setMinimizedLogs(new Set(response.logs.map(log => log.id)));
    } catch (error) {
      console.error('Error loading logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (action: string) => {
    setFilterAction(action);
  };

  const handleClearLogs = async () => {
    if (window.confirm('Are you sure you want to clear all logs?')) {
      try {
        await apiService.clearLogs();
        setLogs([]);
      } catch (error) {
        console.error('Error clearing logs:', error);
      }
    }
  };

  const toggleLogMinimized = (logId: string) => {
    setMinimizedLogs(prev => {
      const newSet = new Set(prev);
      if (newSet.has(logId)) {
        newSet.delete(logId);
      } else {
        newSet.add(logId);
      }
      return newSet;
    });
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const formatDuration = (duration: number) => {
    if (duration < 1000) {
      return `${duration}ms`;
    }
    return `${(duration / 1000).toFixed(2)}s`;
  };

  const getUniqueActions = () => {
    const actions = logs.map(log => log.action);
    return Array.from(new Set(actions)).filter(action => action);
  };

  return (
    <div className="logs-panel">
      <div className="logs-header">
        <h3>Execution Logs</h3>
        <div className="logs-controls">
          <select
            value={filterAction}
            onChange={(e) => handleFilterChange(e.target.value)}
            className="filter-select"
          >
            <option value="">All Actions</option>
            {getUniqueActions().map(action => (
              <option key={action} value={action}>
                {action.charAt(0).toUpperCase() + action.slice(1)}
              </option>
            ))}
          </select>
          <button onClick={handleClearLogs} className="clear-button">
            Clear Logs
          </button>
        </div>
      </div>

      <div className="logs-content">
        {loading ? (
          <div className="loading">Loading logs...</div>
        ) : logs.length === 0 ? (
          <div className="no-logs">No execution logs yet</div>
        ) : (
          <div className="logs-list">
            {logs.map(log => {
              const isMinimized = minimizedLogs.has(log.id);
              return (
                <div
                  key={log.id}
                  className={`log-entry ${log.success ? 'success' : 'error'} ${isMinimized ? 'minimized' : ''}`}
                  onClick={isMinimized ? () => toggleLogMinimized(log.id) : undefined}
                >
                  <div className="log-header">
                    <span className="log-action">{log.action}</span>
                    <div className="log-header-right">
                      <span className="log-timestamp">{formatTimestamp(log.timestamp)}</span>
                      <span className={`log-status ${log.success ? 'success' : 'error'}`}>
                        {log.success ? '✓' : '✗'}
                      </span>
                      <button
                        className="minimize-button"
                        onClick={() => toggleLogMinimized(log.id)}
                        title={isMinimized ? 'Expand' : 'Minimize'}
                      >
                        {isMinimized ? '⤢' : '⤡'}
                      </button>
                    </div>
                  </div>
                  {!isMinimized && (
                    <>
                      <div className="log-details">
                        <div className="log-file">File: {log.file}</div>
                        <div className="log-duration">Duration: {formatDuration(log.duration)}</div>
                        {Object.keys(log.flags).length > 0 && (
                          <div className="log-flags">
                            Flags: {JSON.stringify(log.flags, null, 2)}
                          </div>
                        )}
                      </div>
                      <div className="log-output">
                        <pre>{log.output}</pre>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
});

LogsPanel.displayName = 'LogsPanel';

export default LogsPanel;