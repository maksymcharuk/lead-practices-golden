import { z } from 'zod';

// Matches compose.yaml. Never used in production.
const LOCAL_DATABASE_URL = 'postgres://app:app@localhost:55432/app';

const envSchema = z
  .object({
    APP_VERSION: z.string().default('dev'),
    NODE_ENV: z.string().default('development'),
    HOST: z.string().default('127.0.0.1'),
    PORT: z.coerce.number().int().positive().default(3000),
    DATABASE_URL: z.url().optional(),
    ORIGIN_SECRET: z.string().min(32).optional(),
  })
  .transform((env, ctx) => {
    if (env.NODE_ENV === 'production' && !env.DATABASE_URL) {
      ctx.addIssue({ code: 'custom', message: 'DATABASE_URL is required in production' });
      return z.NEVER;
    }
    return {
      version: env.APP_VERSION,
      host: env.HOST,
      port: env.PORT,
      databaseUrl: env.DATABASE_URL ?? LOCAL_DATABASE_URL,
      originSecret: env.ORIGIN_SECRET,
    };
  });

export function loadConfig(env: NodeJS.ProcessEnv = process.env) {
  return envSchema.parse(env);
}
