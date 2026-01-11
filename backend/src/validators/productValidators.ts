import { z } from 'zod';

export const createProductSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200, 'Name is too long'),
  description: z.string().min(1, 'Description is required'),
  price: z.string().regex(/^\d+(\.\d{1,2})?$/, 'Invalid price format').transform(Number).refine(n => n >= 0, 'Price must be positive'),
  stock: z.coerce.number().int().min(0, 'Stock must be non-negative'),
  category: z.string().min(1, 'Category is required'),
  images: z.array(z.string()).min(1, 'At least one image is required').optional(),
  specifications: z.record(z.any()).optional().nullable(),
  isActive: z.coerce.boolean().optional()
});

export const updateProductSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  description: z.string().min(1).optional(),
  price: z.string().regex(/^\d+(\.\d{1,2})?$/).transform(Number).refine(n => n >= 0).optional(),
  stock: z.coerce.number().int().min(0).optional(),
  category: z.string().min(1).optional(),
  images: z.array(z.string()).optional(),
  specifications: z.record(z.any()).optional().nullable(),
  isActive: z.coerce.boolean().optional()
});

export const createCourseSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title is too long'),
  description: z.string().min(1, 'Description is required'),
  type: z.enum(['ONLINE', 'OFFLINE', 'BOOTCAMP'], { required_error: 'Type is required' }),
  price: z.string().regex(/^\d+(\.\d{1,2})?$/, 'Invalid price format').transform(Number).refine(n => n >= 0, 'Price must be positive'),
  durationHours: z.coerce.number().int().positive('Duration must be positive'),
  instructor: z.string().min(1, 'Instructor is required'),
  syllabus: z.string().optional(),
  coverImage: z.string().url('Invalid cover image URL').optional().nullable(),
  isActive: z.coerce.boolean().optional()
});

export const updateCourseSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().min(1).optional(),
  type: z.enum(['ONLINE', 'OFFLINE', 'BOOTCAMP']).optional(),
  price: z.string().regex(/^\d+(\.\d{1,2})?$/).transform(Number).refine(n => n >= 0).optional(),
  durationHours: z.coerce.number().int().positive().optional(),
  instructor: z.string().min(1).optional(),
  syllabus: z.string().optional(),
  coverImage: z.string().url().optional().nullable(),
  isActive: z.coerce.boolean().optional()
});

export const createNewsSchema = z.object({
  title: z.string().min(1, 'Title is required').max(300, 'Title is too long'),
  content: z.string().min(1, 'Content is required'),
  coverImage: z.string().url('Invalid cover image URL').optional().nullable(),
  author: z.string().min(1, 'Author is required'),
  isPublished: z.coerce.boolean().optional(),
  publishedAt: z.coerce.date().optional()
});

export const createActivitySchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title is too long'),
  description: z.string().min(1, 'Description is required'),
  startTime: z.coerce.date({ required_error: 'Start time is required' }),
  endTime: z.coerce.date({ required_error: 'End time is required' }),
  location: z.string().min(1, 'Location is required'),
  maxParticipants: z.coerce.number().int().positive('Max participants must be positive'),
  fee: z.string().regex(/^\d+(\.\d{1,2})?$/, 'Invalid fee format').transform(Number).refine(n => n >= 0).optional(),
  status: z.enum(['UPCOMING', 'ONGOING', 'COMPLETED', 'CANCELLED']).optional()
}).refine(data => data.endTime > data.startTime, {
  message: 'End time must be after start time',
  path: ['endTime']
});

export const createCompetitionSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title is too long'),
  description: z.string().min(1, 'Description is required'),
  startDate: z.coerce.date({ required_error: 'Start date is required' }),
  endDate: z.coerce.date({ required_error: 'End date is required' }),
  location: z.string().min(1, 'Location is required'),
  registrationFee: z.string().regex(/^\d+(\.\d{1,2})?$/, 'Invalid fee format').transform(Number).refine(n => n >= 0).optional(),
  status: z.enum(['UPCOMING', 'ONGOING', 'COMPLETED', 'CANCELLED']).optional()
}).refine(data => data.endDate > data.startDate, {
  message: 'End date must be after start date',
  path: ['endDate']
});

export const createStudentSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name is too long'),
  birthDate: z.coerce.date({ required_error: 'Birth date is required' }),
  school: z.string().max(200).optional().nullable(),
  gradeLevel: z.coerce.number().int().min(1).max(12).optional().nullable()
});

export const updateStudentSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  birthDate: z.coerce.date().optional(),
  school: z.string().max(200).optional().nullable(),
  gradeLevel: z.coerce.number().int().min(1).max(12).optional().nullable()
});
