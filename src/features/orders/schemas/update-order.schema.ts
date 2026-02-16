import { z } from "zod";
import { numericSchema } from "@/schemas/numeric.schema";

export const UpdateOrderItemSchema = z.object({
  productId: z.string({ error: "ID de producto requerido" }),
  quantity: numericSchema("Cantidad").pipe(
    z.int({ error: "La cantidad debe ser un número entero" }).min(0),
  ),
});

export const UpdateOrderFormSchema = z.object({
  id: z.string({ error: "ID de orden requerido" }),
  clientName: z.string().trim().min(2, "Nombre requerido"),
  contact: z.string().trim().min(5, "Contacto requerido"),
  pickupDate: z.date({ error: "Fecha requerida" }),
  daysRented: numericSchema("Días de Renta").pipe(
    z.int({ error: "Días de renta debe ser entero" }).min(1, "Mínimo 1 día"),
  ),
  items: z
    .array(UpdateOrderItemSchema)
    .min(1, "Debe seleccionar al menos un producto"),
  notes: z.string().trim().optional(),
  forceAdjustPaid: z.boolean().optional().default(false),
});

export type UpdateOrderFormValues = z.input<typeof UpdateOrderFormSchema>;

export const UpdateOrderInputSchema = UpdateOrderFormSchema.extend({
  daysRented: z
    .int({ error: "Días de renta debe ser un número entero" })
    .min(1, "Mínimo 1 día"),
  items: z.array(
    z.object({
      productId: z.string({ error: "ID de producto requerido" }),
      quantity: z
        .int({ error: "La cantidad debe ser un número entero" })
        .min(0, "La cantidad no puede ser negativa"),
    }),
    { error: "Debe seleccionar al menos un producto" },
  ),
  pickupDate: z
    .string({ error: "Fecha requerida" })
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
