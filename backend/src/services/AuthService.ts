import { Client } from 'ssh2';

export interface SSHCredentials {
  host?: string;
  username: string;
  password: string;
  port?: number;
}

export class AuthService {
  async authenticate(credentials: SSHCredentials): Promise<boolean> {
    return new Promise((resolve) => {
      const conn = new Client();
      conn.on('ready', () => {
        // Successfully authenticated
        conn.end();
        resolve(true);
      });

      conn.on('error', (err) => {
        console.error('SSH connection error:', err.message);
        resolve(false);
      });

      conn.connect({
        host: credentials.host, // Always connect to localhost
        port: credentials.port || 22,
        username: credentials.username,
        password: credentials.password,
        readyTimeout: 5000, // 5 second timeout
      });
    });
  }
}