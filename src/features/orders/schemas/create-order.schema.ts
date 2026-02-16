import { z } from "zod";
import { numericSchema } from "@/schemas/numeric.schema";

export const CreateOrderItemSchema = z.object({
  productId: z.string({ error: "ID de producto requerido" }),
  quantity: numericSchema("Cantidad").pipe(
    z.int({ error: "La cantidad debe ser un número entero" }).min(0),
  ),
});

export const CreateOrderFormSchema = z.object({
  clientName: z.string().trim().min(2, "Nombre requerido"),
  contact: z.string().trim().min(5, "Contacto requerido"),
  pickupDate: z.date({ error: "Fecha requerida" }),
  daysRented: numericSchema("Días de Renta").pipe(
    z.int({ error: "Días de renta debe ser entero" }).min(1, "Mínimo 1 día"),
  ),
  items: z
    .array(CreateOrderItemSchema)
    .min(1, "Debe seleccionar al menos un producto"),
  notes: z.string().trim().optional(),
});

export type CreateOrderFormValues = z.input<typeof CreateOrderFormSchema>;

export const CreateOrderInputSchema = CreateOrderFormSchema.extend({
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
