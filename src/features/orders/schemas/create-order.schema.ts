import { z } from "zod";

export const createOrderSchema = z.object({
  clientName: z.string().min(2, "El nombre debe tener al menos 2 letras"),
  contact: z.string().optional(),
  pickupDate: z.date("La fecha es obligatoria"),
  daysRented: z.int().min(1, "Mínimo 1 día de renta"),
  chairs: z.int().min(0),
  tables: z.int().min(0),
  tablecloths: z.int().min(0),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
