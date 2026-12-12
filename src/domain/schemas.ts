import { z } from "zod";

export const categorySchema = z.enum(["Depot", "Ladepunkt", "Kundencenter"]);
export const categoryFilterSchema = z.enum(["Alle", "Depot", "Ladepunkt", "Kundencenter"]);
export const statusSchema = z.enum(["Aktiv", "Wartung"]);

export const nearbyQuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  radiusMeters: z.coerce.number().min(100).max(50000).default(5000),
  category: categoryFilterSchema.default("Alle"),
});

export const createLocationSchema = z.object({
  name: z.string().trim().min(2).max(120),
  category: categorySchema,
  city: z.string().trim().min(2).max(80).default("Frankfurt am Main"),
  address: z.string().trim().min(3).max(200),
  status: statusSchema.default("Aktiv"),
  notes: z.string().trim().max(280).default(""),
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
});

export const updateLocationSchema = z.object({
  status: statusSchema.optional(),
  notes: z.string().trim().max(280).optional(),
  name: z.string().trim().min(2).max(120).optional(),
});
