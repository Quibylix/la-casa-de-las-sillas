import { z } from "zod";

export const UpdateOrderSchema = z.object({
  id: z.string(),
  clientName: z.string().min(2, "Nombre requerido"),
  contact: z.string().min(5, "Contacto requerido"),
  pickupDate: z.date(),
  daysRented: z.int().min(1, "Mínimo 1 día"),
  chairs: z.int().min(0),
  tables: z.int().min(0),
  tablecloths: z.int().min(0),
  notes: z.string().optional(),
  forceAdjustPaid: z.boolean().optional().default(false),
});

export type UpdateOrderInput = z.infer<typeof UpdateOrderSchema>;

export const UpdateOrderResponseSchema = z.object({
  success: z.boolean(),
  needsConfirmation: z.boolean().optional(),
  message: z.string().optional(),
});

export type UpdateOrderResponse = z.infer<typeof UpdateOrderResponseSchema>;
