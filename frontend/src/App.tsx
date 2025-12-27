import React, { useState, useEffect, useRef } from 'react';
import { ApiService } from './services/ApiService';
import { FileBrowser, FormField, Button, OutputDisplay, LogsPanel, Login } from './components';
import { useAuth } from './contexts/AuthContext';
import { ScriptFlags, ActionConfig, ActionConfigsResponse } from './types';
import './App.css';

const App: React.FC = () => {
  const { user } = useAuth();

  if (!user) {
    return <Login />;
  }

  return <MainApp />;
};

const MainApp: React.FC = () => {
  const { user, logout } = useAuth();
  const [selectedFile, setSelectedFile] = useState<string>('');
  const [browserOpen, setBrowserOpen] = useState(false);
  const [flags, setFlags] = useState<ScriptFlags>({});
  const [output, setOutput] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [actionConfigs, setActionConfigs] = useState<{ [action: string]: ActionConfig }>({});
  const [availableActions, setAvailableActions] = useState<string[]>([]);
  const [configsLoading, setConfigsLoading] = useState(true);
  const [logsPanelWidth, setLogsPanelWidth] = useState<number>(400); // Default width in pixels
  const [isResizing, setIsResizing] = useState<boolean>(false);
  const logsPanelRef = useRef<any>(null);
  const apiService = new ApiService();

  // Load action configurations on mount
  useEffect(() => {
    loadActionConfigurations();
  }, []);

  const loadActionConfigurations = async () => {
    try {
      const [configsResponse, actionsResponse] = await Promise.all([
        apiService.getActionConfigs(),
        apiService.getAvailableActions()
      ]);
      setActionConfigs(configsResponse.actions);
      setAvailableActions(actionsResponse.actions);
    } catch (error) {
      console.error('Error loading action configurations:', error);
      // Fallback to hardcoded actions if API fails
      setAvailableActions(['upper', 'lower', 'reverse', 'count']);
    } finally {
      setConfigsLoading(false);
    }
  };

  const handleFileSelect = (filePath: string) => {
    setSelectedFile(filePath);
  };

  const handleFlagChange = (key: keyof ScriptFlags, value: any) => {
    setFlags(prev => ({ ...prev, [key]: value }));
  };

  const handleActionChange = (action: string) => {
    // Reset flags when action changes
    setFlags({ action });
    // Set default values for the new action
    const config = actionConfigs[action];
    if (config) {
      const defaultFlags: ScriptFlags = { action };
      config.flags.forEach(flag => {
        if (flag.default !== null && flag.default !== undefined) {
          defaultFlags[flag.name as keyof ScriptFlags] = flag.default;
        }
      });
      setFlags(defaultFlags);
    }
  };

  const renderActionOptions = () => {
    if (configsLoading) {
      return [<option key="loading" value="">Loading actions...</option>];
    }

    const options = [<option key="select" value="">Select action</option>];

    availableActions.forEach(action => {
      const config = actionConfigs[action];
      const label = config ? config.name : action.charAt(0).toUpperCase() + action.slice(1);
      options.push(
        <option key={action} value={action}>
          {label}
        </option>
      );
    });

    return options;
  };

  const renderDynamicFlags = () => {
    const selectedAction = flags.action;
    if (!selectedAction || !actionConfigs[selectedAction]) {
      return null;
    }

    const config = actionConfigs[selectedAction];
    return config.flags.map(flag => {
      const value = flags[flag.name as keyof ScriptFlags];

      switch (flag.type) {
        case 'number':
          return (
            <FormField
              key={flag.name}
              type="number"
              label={flag.label}
              value={typeof value === 'number' ? value : (value ? Number(value) : '')}
              onChange={(val) => handleFlagChange(flag.name as keyof ScriptFlags, val)}
            />
          );
        case 'boolean':
          return (
            <FormField
              key={flag.name}
              type="checkbox"
              label={flag.label}
              checked={Boolean(value)}
              onChange={(checked) => handleFlagChange(flag.name as keyof ScriptFlags, checked)}
            />
          );
        case 'string':
        default:
          return (
            <FormField
              key={flag.name}
              type="text"
              label={flag.label}
              value={typeof value === 'string' ? value : String(value || '')}
              onChange={(val) => handleFlagChange(flag.name as keyof ScriptFlags, val)}
            />
          );
      }
    });
  };

  const handleRunScript = async () => {
    if (!selectedFile) {
      setOutput('Please select a file.');
      return;
    }

    setLoading(true);
    setOutput('Running script...');

    try {
      const response = await apiService.runScript(selectedFile, flags);
      setOutput(response.output);
      // Refresh logs after successful execution
      if (logsPanelRef.current) {
        logsPanelRef.current.refreshLogs();
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      setOutput(`Error: ${errorMessage}`);
      // Also refresh logs on error to show the failed execution
      if (logsPanelRef.current) {
        logsPanelRef.current.refreshLogs();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResizeStart = (e: React.MouseEvent) => {
    setIsResizing(true);
    e.preventDefault();
  };

  const handleResizeMove = (e: MouseEvent) => {
    if (!isResizing) return;

    const container = document.querySelector('.app-content') as HTMLElement;
    if (!container) return;

    const containerRect = container.getBoundingClientRect();
    const newWidth = containerRect.right - e.clientX;

    // Constrain the width between 200px and 800px
    const constrainedWidth = Math.max(200, Math.min(800, newWidth));
    setLogsPanelWidth(constrainedWidth);
  };

  const handleResizeEnd = () => {
    setIsResizing(false);
  };

  // Add global mouse event listeners for resize
  useEffect(() => {
    if (isResizing) {
      document.addEventListener('mousemove', handleResizeMove);
      document.addEventListener('mouseup', handleResizeEnd);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    } else {
      document.removeEventListener('mousemove', handleResizeMove);
      document.removeEventListener('mouseup', handleResizeEnd);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    }

    return () => {
      document.removeEventListener('mousemove', handleResizeMove);
      document.removeEventListener('mouseup', handleResizeEnd);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizing]);

  return (
    <div className="app">
      <div className="app-header">
        <h1>Server Script Runner</h1>
        <div className="user-info">
          <span>Welcome, {user?.username}</span>
          <Button onClick={logout} variant="secondary" size="small">
            Logout
          </Button>
        </div>
      </div>

      <div className="app-content">
        <div className="main-panel">
          <div className="main-panel-content">
            <div className="form-section">
              <div className="file-selection">
                <FormField
                  type="text"
                  label="Selected File"
                  value={selectedFile || 'None'}
                  onChange={() => {}}
                  readOnly={true}
                  className="selected-file-display"
                />
                <Button onClick={() => setBrowserOpen(true)} variant="secondary">
                  Browse Files
                </Button>
              </div>

              <div className="action-selection">
                <FormField
                  type="select"
                  label="Action"
                  value={flags.action || ''}
                  onChange={handleActionChange}
                >
                  {renderActionOptions()}
                </FormField>
              </div>

              <div className="flags-section">
                {renderDynamicFlags()}
              </div>

              <div className="action-section">
                <div className="button-group">
                  <Button onClick={handleRunScript} disabled={loading} className="primary">
                    {loading ? 'Running...' : 'Run Script'}
                  </Button>
                </div>
              </div>
            </div>

            <div className="output-section">
              <OutputDisplay output={output} loading={loading} />
            </div>
          </div>
        </div>

        <div
          className="resize-handle"
          onMouseDown={handleResizeStart}
        >
          <div className="resize-handle-line"></div>
        </div>

        <div
          className="logs-panel-container"
          style={{ width: `${logsPanelWidth}px` }}
        >
          <LogsPanel ref={logsPanelRef} apiService={apiService} />
        </div>
      </div>

      <FileBrowser
        isOpen={browserOpen}
        onClose={() => setBrowserOpen(false)}
        onFileSelect={handleFileSelect}
      />
    </div>
  );
};

export default App;