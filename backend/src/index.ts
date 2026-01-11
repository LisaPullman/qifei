import { startServer } from './app';
import { ensureDefaultAdmin } from './services/adminBootstrap';

const bootstrap = async () => {
  await ensureDefaultAdmin();
  startServer();
};

bootstrap();
