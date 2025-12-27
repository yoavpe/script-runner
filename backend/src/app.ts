import express from 'express';
import * as path from 'path';
import cors from 'cors';
import { createApiRouter } from './routes/api';

export class App {
  private app: express.Application;

  constructor() {
    this.app = express();
    this.configureMiddleware();
    this.configureRoutes();
  }

  private configureMiddleware(): void {
    this.app.use(cors());
    this.app.use(express.json());
    this.app.use(express.static(path.join(__dirname, '../public')));
  }

  private configureRoutes(): void {
    this.app.use('/api', createApiRouter());
  }

  public getApp(): express.Application {
    return this.app;
  }
}