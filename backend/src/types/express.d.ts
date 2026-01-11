import type { User } from '@prisma/client';

declare module 'express-serve-static-core' {
  interface Request {
    user?: Pick<User, 'id' | 'phone' | 'name' | 'role'>;
    id?: string;
  }
}
