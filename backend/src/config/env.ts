import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ocai_awards_2026',
  jwtSecret: process.env.JWT_SECRET || 'ocai_awards_2026_fallback_secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  autoInMemoryFallback: process.env.AUTO_IN_MEMORY_FALLBACK !== 'false',
  seedOnEmpty: process.env.SEED_ON_EMPTY !== 'false',
};
