import { createApp } from './app';
import { connectDatabase, disconnectDatabase } from './config/db';
import { env } from './config/env';
import { ensureSeedData } from './seed/seedData';

async function bootstrap() {
  try {
    await connectDatabase();
    if (env.seedOnEmpty) {
      await ensureSeedData();
    }

    const app = createApp();
    const server = app.listen(env.port, () => {
      console.log(`[API] OCAI Awards 2026 server listening on http://localhost:${env.port}`);
    });

    const shutdown = async () => {
      console.log('[API] Shutting down gracefully...');
      server.close(async () => {
        await disconnectDatabase();
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (err) {
    console.error('[API] Failed to start server:', err);
    process.exit(1);
  }
}

bootstrap();
