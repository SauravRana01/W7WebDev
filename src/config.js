const { z } = require('zod');

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
  CORS_ORIGIN: z.string().default('*'),
  TRUST_PROXY: z.enum(['0', '1']).default('0')
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error(
    'Startup configuration is incomplete. Copy .env.example to .env, set MONGODB_URI to your MongoDB connection string, then start the server again.',
    parsed.error.flatten().fieldErrors
  );
  process.exit(1);
}
module.exports = parsed.data;
