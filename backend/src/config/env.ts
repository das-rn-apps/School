import 'dotenv/config'
import { z } from 'zod'

// Define expected env vars and validate them
const EnvSchema = z.object({
  PORT: z.string().default('5000'),
  MONGO_URI: z.string().optional(),
  JWT_SECRET: z.string().min(8, 'JWT_SECRET must be at least 8 characters'),
  ORIGIN: z.string().default('http://localhost:5173'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
})

const parsed = EnvSchema.safeParse(process.env)
if (!parsed.success) {
  console.error('❌ Invalid environment configuration:')
  console.error(parsed.error.format())
  process.exit(1)
}

const envData = parsed.data

export const env = {
  port: Number(envData.PORT),
  mongoUri: envData.MONGO_URI ?? '',
  jwtSecret: envData.JWT_SECRET,
  origin: envData.ORIGIN,
  nodeEnv: envData.NODE_ENV,
  isProd: envData.NODE_ENV === 'production',
}
