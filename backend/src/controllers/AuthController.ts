import { Request, Response } from 'express';
import { AuthService, SSHCredentials } from '../services/AuthService';

export class AuthController {
  constructor(private authService: AuthService) {}

  async login(req: Request, res: Response): Promise<void> {
    try {
      const { username, password, host }: SSHCredentials = req.body;

      if (!username || !password) {
        res.status(400).json({ error: 'Username, password are required' });
        return;
      }

      console.error('Attempting login for user:', username, 'to host:', host);
      const isAuthenticated = await this.authService.authenticate({
        username,
        password,
        host
     });

      if (isAuthenticated) {
        // In a real app, you'd create a proper session/token here
        res.json({
          success: true,
          user: { username }
        });
      } else {
        res.status(401).json({ error: 'Authentication failed' });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Authentication error';
      res.status(500).json({ error: message });
    }
  }

  async logout(req: Request, res: Response): Promise<void> {
    // In a real app, you'd invalidate the session/token here
    res.json({ success: true });
  }

  async verify(req: Request, res: Response): Promise<void> {
    // In a real app, you'd verify the session/token here
    res.json({ authenticated: true });
  }
}