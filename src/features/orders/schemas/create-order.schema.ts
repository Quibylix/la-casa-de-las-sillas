import { z } from "zod";

export const createOrderSchema = z.object({
  clientName: z.string().min(2, "Nombre requerido"),
  contact: z.string().min(5, "Contacto requerido"),
  pickupDate: z.date(),
  daysRented: z.number().min(1, "Mínimo 1 día"),
  chairs: z.number().min(0),
  tables: z.number().min(0),
  tablecloths: z.number().min(0),
  notes: z.string().optional(),
});

export const CreateOrderResponseSchema = z.object({
  id: z.string(),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type CreateOrderResponse = z.infer<typeof CreateOrderResponseSchema>;
