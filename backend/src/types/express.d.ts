declare module 'express-serve-static-core' {
  interface Request {
    user?: {
      id: number;
      phone?: string;
      name: string;
      role: string;
      studentId?: number;
    };
    id?: string;
  }
}
