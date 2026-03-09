import { Router, Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import prisma from '../config/prisma';
import { HttpError } from './errors';

type PrismaModel = keyof typeof prisma;

type CrudConfig<TModel extends PrismaModel, TCreate, TUpdate> = {
  model: TModel;
  validateCreate?: (data: any) => TCreate;
  validateUpdate?: (data: any) => TUpdate;
  beforeCreate?: (data: TCreate) => Promise<TCreate>;
  afterCreate?: (result: any) => Promise<void>;
  beforeUpdate?: (id: number, data: TUpdate) => Promise<TUpdate>;
  afterUpdate?: (result: any) => Promise<void>;
  beforeDelete?: (id: number) => Promise<void>;
  afterDelete?: (id: number) => Promise<void>;
  transformResponse?: (data: any) => any;
};

type CreateCrudRouterOptions = {
  paginate?: boolean;
  defaultPageSize?: number;
};

/**
 * Create a generic CRUD router for any Prisma model
 * Reduces code duplication and provides consistent API patterns
 */
export const createCrudRouter = <
  TModel extends PrismaModel,
  TCreate extends Prisma.Args<typeof prisma[TModel]>['create']['data'],
  TUpdate extends Prisma.Args<typeof prisma[TModel]>['update']['data']
>(
  config: CrudConfig<TModel, TCreate, TUpdate>,
  options: CreateCrudRouterOptions = {}
): Router => {
  const {
    model,
    validateCreate,
    validateUpdate,
    beforeCreate,
    afterCreate,
    beforeUpdate,
    afterUpdate,
    beforeDelete,
    afterDelete,
    transformResponse
  } = config;

  const { paginate = false, defaultPageSize = 20 } = options;

  const router = Router();

  const modelDelegate = (prisma[model] as any);

  /**
   * GET / - List all items with optional pagination
   */
  router.get('/', async (req: Request, res: Response) => {
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || defaultPageSize;

    if (paginate) {
      const skip = (page - 1) * pageSize;
      const [items, total] = await Promise.all([
        modelDelegate.findMany({
          skip,
          take: pageSize,
          orderBy: { id: 'desc' }
        }),
        modelDelegate.count()
      ]);

      const response = transformResponse
        ? { data: items.map(transformResponse), total, page, pageSize }
        : { data: items, total, page, pageSize };

      return res.json(response);
    }

    const items = await modelDelegate.findMany({
      orderBy: { id: 'desc' }
    });

    const response = transformResponse ? items.map(transformResponse) : items;
    res.json(response);
  });

  /**
   * GET /:id - Get single item by ID
   */
  router.get('/:id', async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!id || Number.isNaN(id)) {
      throw new HttpError('Invalid ID', 400);
    }

    const item = await modelDelegate.findUnique({
      where: { id }
    });

    if (!item) {
      throw new HttpError('Resource not found', 404);
    }

    const response = transformResponse ? transformResponse(item) : item;
    res.json(response);
  });

  /**
   * POST / - Create new item
   */
  router.post('/', async (req: Request, res: Response) => {
    let data = req.body;

    // Validate create data
    if (validateCreate) {
      data = validateCreate(data);
    }

    // Run beforeCreate hook
    if (beforeCreate) {
      data = await beforeCreate(data);
    }

    const item = await modelDelegate.create({
      data
    });

    // Run afterCreate hook
    if (afterCreate) {
      await afterCreate(item);
    }

    const response = transformResponse ? transformResponse(item) : item;
    res.status(201).json(response);
  });

  /**
   * PUT /:id - Update item
   */
  router.put('/:id', async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!id || Number.isNaN(id)) {
      throw new HttpError('Invalid ID', 400);
    }

    let data = req.body;

    // Validate update data
    if (validateUpdate) {
      data = validateUpdate(data);
    }

    // Run beforeUpdate hook
    if (beforeUpdate) {
      data = await beforeUpdate(id, data);
    }

    const item = await modelDelegate.update({
      where: { id },
      data
    });

    // Run afterUpdate hook
    if (afterUpdate) {
      await afterUpdate(item);
    }

    const response = transformResponse ? transformResponse(item) : item;
    res.json(response);
  });

  /**
   * DELETE /:id - Delete item
   */
  router.delete('/:id', async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    if (!id || Number.isNaN(id)) {
      throw new HttpError('Invalid ID', 400);
    }

    // Run beforeDelete hook
    if (beforeDelete) {
      await beforeDelete(id);
    }

    await modelDelegate.delete({
      where: { id }
    });

    // Run afterDelete hook
    if (afterDelete) {
      await afterDelete(id);
    }

    res.json({ success: true });
  });

  return router;
};

/**
 * Helper function to convert various types to number
 */
export const toNumber = (value: unknown): number | null => {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
};

/**
 * Helper function to convert various types to Date
 */
export const toDate = (value: unknown): Date | null => {
  if (!value) return null;
  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? null : date;
};

/**
 * Helper function to convert string to boolean
 */
export const toBoolean = (value: unknown): boolean => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    return value.toLowerCase() === 'true' || value === '1';
  }
  return Boolean(value);
};

/**
 * Helper to strip undefined values from object
 */
export const stripUndefined = <T extends Record<string, any>>(obj: T): T => {
  return Object.fromEntries(
    Object.entries(obj).filter(([_, v]) => v !== undefined)
  ) as T;
};
