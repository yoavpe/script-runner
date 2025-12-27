"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const ssh2_1 = require("ssh2");
class AuthService {
    async authenticate(credentials) {
        return new Promise((resolve) => {
            const conn = new ssh2_1.Client();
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
                host: credentials.host || 'localhost',
                port: credentials.port || 22,
                username: credentials.username,
                password: credentials.password,
                readyTimeout: 5000, // 5 second timeout
            });
        });
    }
}
exports.AuthService = AuthService;
