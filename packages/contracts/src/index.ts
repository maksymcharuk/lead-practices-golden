// The full 'zod' entry point adds every error translation to the web bundle.
import * as z from 'zod/mini';

export const systemStatusSchema = z.object({
  database: z.enum(['up', 'down']),
  checkedAt: z.iso.datetime(),
});
export type SystemStatus = z.infer<typeof systemStatusSchema>;
