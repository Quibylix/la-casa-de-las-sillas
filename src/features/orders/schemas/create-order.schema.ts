import { z } from "zod";

export const CreateOrderFormSchema = z.object({
  clientName: z.string().min(2, "Nombre requerido"),
  contact: z.string().min(5, "Contacto requerido"),
  pickupDate: z.date("Fecha requerida"),
  daysRented: z.number().min(1, "Mínimo 1 día"),
  chairs: z.number().min(0),
  tables: z.number().min(0),
  tablecloths: z.number().min(0),
  notes: z.string().optional(),
});

export type CreateOrderFormValues = z.infer<typeof CreateOrderFormSchema>;

export const CreateOrderInputSchema = CreateOrderFormSchema.extend({
  pickupDate: z
    .string()
    .refine((date) => !isNaN(Date.parse(date)), {
      message: "Fecha inválida",
    })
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
