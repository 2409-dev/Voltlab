import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Enter a valid email address').max(120),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(100),
});

export const shippingAddressSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(100),
  email: z.string().trim().email('Valid email is required'),
  phone: z.string().trim().min(7, 'Phone number is required').max(25),
  addressLine1: z.string().trim().min(4, 'Street address is required').max(160),
  addressLine2: z.string().trim().max(160).optional().default(''),
  city: z.string().trim().min(2, 'City is required').max(80),
  state: z.string().trim().min(2, 'State / Province is required').max(80),
  postalCode: z.string().trim().min(3, 'Postal code is required').max(20),
  country: z.string().trim().min(2, 'Country is required').max(80),
  institution: z.string().trim().max(120).optional().default(''),
});

export const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(100),
      })
    )
    .min(1, 'Cart cannot be empty'),
  shippingAddress: shippingAddressSchema,
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(80),
  email: z.string().trim().email('Enter a valid email address').max(120),
  subject: z.string().trim().min(3, 'Subject is required').max(140),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(3000),
});

export const hotspotItemSchema = z.object({
  id: z.string().trim().min(1),
  label: z.string().trim().min(1),
  description: z.string().trim().min(1),
  position: z.string().trim().min(1),
  normal: z.string().trim().min(1),
});

export const adminProductSchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
  categoryId: z.coerce.number().int().positive(),
  sku: z.string().trim().min(2).max(60),
  priceCents: z.coerce.number().int().min(1),
  stock: z.coerce.number().int().min(0),
  thumbnailUrl: z.string().trim().min(1),
  modelUrl: z.string().trim().nullable().optional(),
  posterUrl: z.string().trim().nullable().optional(),
  hotspotsJson: z.string().default('[]'),
  shortDescription: z.string().trim().min(5).max(500),
  learningGuideMarkdown: z.string().trim().min(5),
  specsJson: z.string().default('{}'),
  featured: z.boolean().default(false),
});

export const adminCategorySchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
  parentId: z.number().int().positive().nullable().optional().default(null),
  displayOrder: z.coerce.number().int().min(0).default(0),
  description: z.string().trim().max(400).default(''),
});

export const adminOrderStatusSchema = z.object({
  status: z.enum(['PENDING', 'PAID', 'SHIPPED']),
});

export const adminContactStatusSchema = z.object({
  status: z.enum(['NEW', 'READ', 'RESOLVED']),
});

export const aiChatSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().min(1).max(4000),
      })
    )
    .min(1)
    .max(20),
  productSlug: z.string().trim().optional(),
});
