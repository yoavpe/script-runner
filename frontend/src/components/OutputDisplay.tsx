import React from 'react';
import './OutputDisplay.css';

interface OutputDisplayProps {
  output: string;
  loading?: boolean;
  className?: string;
}

export const OutputDisplay: React.FC<OutputDisplayProps> = ({
  output,
  loading = false,
  className = ''
}) => {
  return (
    <div className={`output-display ${className}`}>
      {loading ? (
        <div className="output-loading">Running...</div>
      ) : (
        <pre className="output-content">{output}</pre>
      )}
    </div>
  );
};