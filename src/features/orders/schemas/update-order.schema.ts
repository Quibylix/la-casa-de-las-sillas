import { z } from "zod";
import { numericSchema } from "@/schemas/numeric.schema";

export const UpdateOrderFormSchema = z.object({
  id: z.string(),
  clientName: z.string().min(2, "Nombre requerido"),
  contact: z.string().min(5, "Contacto requerido"),
  pickupDate: z.date("Fecha requerida"),
  daysRented: numericSchema("Días de Renta").pipe(
    z.int().min(1, "Mínimo 1 día"),
  ),
  chairs: numericSchema("Sillas").pipe(z.int().min(0)),
  tables: numericSchema("Mesas").pipe(z.int().min(0)),
  tablecloths: numericSchema("Manteles").pipe(z.int().min(0)),
  notes: z.string().optional(),
  forceAdjustPaid: z.boolean().optional().default(false),
});

export type UpdateOrderFormValues = z.infer<typeof UpdateOrderFormSchema>;

export const UpdateOrderInputSchema = UpdateOrderFormSchema.extend({
  pickupDate: z
    .string()
    .refine((date) => !isNaN(Date.parse(date)), { error: "Fecha inválida" })
    .transform((date) => new Date(date)),
});

export type UpdateOrderInput = z.input<typeof UpdateOrderInputSchema>;
export type UpdateOrderParsedInput = z.infer<typeof UpdateOrderInputSchema>;

export const UpdateOrderResponseSchema = z
  .object({
    data: z.object({
      success: z.boolean(),
      needsConfirmation: z.boolean().optional(),
      message: z.string().optional(),
    }),
  })
  .or(
    z.object({
      error: z.string(),
    }),
  );

export type UpdateOrderResponse = z.infer<typeof UpdateOrderResponseSchema>;
export type UpdateOrderSuccessData = Extract<
  UpdateOrderResponse,
  { data: unknown }
>["data"];
