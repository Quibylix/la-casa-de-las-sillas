import { z } from "zod";
import { numericSchema } from "@/schemas/numeric.schema";

export const CreateProductFormSchema = z.object({
  name: z.string().trim().min(2, "El nombre es requerido"),
  type: z.string().trim().min(2, "El tipo es requerido"),
  stock: numericSchema("Stock").pipe(z.int().nonnegative()),
  price: numericSchema("Precio").pipe(z.number().nonnegative()),
});

export type CreateProductFormValues = z.input<typeof CreateProductFormSchema>;

export const CreateProductInputSchema = CreateProductFormSchema.extend({
  stock: z
    .number({ error: "El stock debe ser un número" })
    .int({ error: "El stock debe ser un número entero" })
    .nonnegative("El stock no puede ser negativo"),
  price: z
    .number({ error: "El precio debe ser un número" })
    .transform((val) => Math.round(val * 100)),
});

export type CreateProductInput = z.input<typeof CreateProductInputSchema>;
export type CreateProductParsedInput = z.infer<typeof CreateProductInputSchema>;

export const CreateProductResponseSchema = z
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

export type CreateProductResponse = z.infer<typeof CreateProductResponseSchema>;
export type CreateProductSuccessData = Extract<
  CreateProductResponse,
  { data: unknown }
>["data"];
