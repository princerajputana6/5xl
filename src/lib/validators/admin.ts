import { z } from "zod";

export const ORDER_STATUS_VALUES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
] as const;

export const orderStatusSchema = z.object({
  status: z.enum(ORDER_STATUS_VALUES),
  note: z.string().trim().max(240).optional(),
});

export const PRODUCT_STATUS_VALUES = ["draft", "active", "archived"] as const;

export const nutritionRowSchema = z.object({
  label: z.string().trim().min(1, "Label is required"),
  value: z.string().trim().min(1, "Value is required"),
});

export const keyBenefitSchema = z.object({
  title: z.string().trim().min(1, "Benefit title is required"),
  description: z.string().trim().optional(),
  icon: z.string().trim().optional(),
  images: z.array(z.string()).max(6, "Up to 6 images per benefit").optional(),
});

export const productVariantSchema = z.object({
  label: z.string().trim().min(1, "Variant label is required"),
  flavour: z.string().trim().optional(),
  size: z.string().trim().optional(),
  sku: z.string().trim().min(1, "Variant SKU is required"),
  price: z.number().min(0),
  mrp: z.number().min(0),
  stock: z.number().int().min(0),
});

export const adminProductSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required")
    .regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers and hyphens only"),
  sku: z.string().trim().min(1, "SKU is required"),
  brand: z.string().min(1, "Select a brand"),
  category: z.string().min(1, "Select a category"),
  categoryIds: z.array(z.string()).max(8).optional(),
  price: z.number({ error: "Price is required" }).min(0),
  mrp: z.number({ error: "MRP is required" }).min(0),
  stock: z.number().int().min(0).optional(),
  gstPct: z.number().min(0).max(28).optional(),
  shortDescription: z.string().trim().optional(),
  description: z.string().trim().optional(),
  images: z.array(z.string()).max(10, "Up to 10 images per product").optional(),
  goals: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
  status: z.enum(PRODUCT_STATUS_VALUES).optional(),
  isFeatured: z.boolean().optional(),
  isBestseller: z.boolean().optional(),

  // Per-product SEO
  canonicalUrl: z.string().trim().optional(),
  noIndex: z.boolean().optional(),
  redirectTo: z.string().trim().optional(),

  // Storefront detail content
  benefits: z.array(z.string().trim().min(1)).optional(),
  keyBenefits: z.array(keyBenefitSchema).max(12).optional(),
  frequentlyBoughtWith: z.array(z.string()).max(6).optional(),
  faqs: z
    .array(
      z.object({
        question: z.string().trim().min(1, "Question is required"),
        answer: z.string().trim().min(1, "Answer is required"),
      })
    )
    .max(20)
    .optional(),
  ingredients: z.array(z.string().trim().min(1)).optional(),
  usage: z.string().trim().optional(),
  nutritionFacts: z.array(nutritionRowSchema).optional(),
  variants: z.array(productVariantSchema).optional(),
  seo: z
    .object({
      title: z.string().trim().optional(),
      description: z.string().trim().optional(),
    })
    .optional(),
});

export type AdminProductInput = z.infer<typeof adminProductSchema>;
