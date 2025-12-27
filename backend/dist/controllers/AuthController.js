"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
class AuthController {
    constructor(authService) {
        this.authService = authService;
    }
    async login(req, res) {
        try {
            const { username, password } = req.body;
            if (!username || !password ) {
                res.status(400).json({ error: 'Username and password are required' });
                return;
            }
            const isAuthenticated = await this.authService.authenticate({
                username,
                password
            });
            if (isAuthenticated) {
                // In a real app, you'd create a proper session/token here
                res.json({
                    success: true,
                    user: { username }
                });
            }
            else {
                res.status(401).json({ error: 'Authentication failed' });
            }
        }
        catch (error) {
            const message = error instanceof Error ? error.message : 'Authentication error';
            res.status(500).json({ error: message });
        }
    }
    async logout(req, res) {
        // In a real app, you'd invalidate the session/token here
        res.json({ success: true });
    }
    async verify(req, res) {
        // In a real app, you'd verify the session/token here
        res.json({ authenticated: true });
    }
}
exports.AuthController = AuthController;
