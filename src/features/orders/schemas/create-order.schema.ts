import { z } from "zod";
import { numericSchema } from "@/schemas/numeric.schema";

export const CreateOrderFormSchema = z.object({
  clientName: z.string().trim().min(2, "Nombre requerido"),
  contact: z.string().trim().min(5, "Contacto requerido"),
  pickupDate: z.date({ error: "Fecha requerida" }),
  daysRented: numericSchema("Días de Renta").pipe(
    z.int().min(1, "Mínimo 1 día"),
  ),
  chairs: numericSchema("Sillas").pipe(z.int().min(0)),
  tables: numericSchema("Mesas").pipe(z.int().min(0)),
  tablecloths: numericSchema("Manteles").pipe(z.int().min(0)),
  notes: z.string().trim().optional(),
});

export type CreateOrderFormValues = z.infer<typeof CreateOrderFormSchema>;

export const CreateOrderInputSchema = CreateOrderFormSchema.extend({
  pickupDate: z
    .string({ error: "Fecha requerida" })
    .refine((date) => !isNaN(Date.parse(date)), { error: "Fecha inválida" })
    .transform((date) => new Date(date)),
});

export type CreateOrderInput = z.input<typeof CreateOrderInputSchema>;
export type CreateOrderParsedInput = z.infer<typeof CreateOrderInputSchema>;

export const CreateOrderResponseSchema = z
  .object({
    data: z.object({
      id: z.string(),
    }),
  })
  .or(
    z.object({
      error: z.string(),
    }),
  );

export type CreateOrderResponse = z.infer<typeof CreateOrderResponseSchema>;
export type CreateOrderSuccessData = Extract<
  CreateOrderResponse,
  { data: unknown }
>["data"];
