import { bootstrapApplication } from '@angular/platform-browser';
import { config as configureZod } from 'zod/mini';
import { App } from './app/app';
import { appConfig } from './app/app.config';

// Zod's fast path uses `new Function`, which our Content Security Policy blocks.
configureZod({ jitless: true });

bootstrapApplication(App, appConfig).catch((error: unknown) => {
  console.error(error);
});
