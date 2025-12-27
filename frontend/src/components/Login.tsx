import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { FormField } from './FormField';
import { Button } from './Button';
import './Login.css';

const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [host, setHost] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, isLoading } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username || !password ) {
      setError('All fields are required');
      return;
    }

    const success = await login(username, password, host);
    if (!success) {
      setError('Invalid credentials or connection failed');
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>Server Script Runner</h1>
          <p>Please authenticate to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
            <FormField
            type="text"
            label="host"
            value={host}
            onChange={(value) => setHost(value as string)}
            placeholder="Enter your username"
          />
          <FormField
            type="text"
            label="Username"
            value={username}
            onChange={(value) => setUsername(value as string)}
            placeholder="Enter your username"
          />

          <FormField
            type="password"
            label="Password"
            value={password}
            onChange={(value) => setPassword(value as string)}
            placeholder="Enter your password"
          />

          {error && (
            <div className="login-error">
              {error}
            </div>
          )}

          <Button
            type="submit"
            disabled={isLoading}
            className="primary"
          >
            {isLoading ? 'Connecting...' : 'Login'}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default Login;