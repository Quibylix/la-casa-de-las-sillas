import { z } from "zod";
import { numericSchema } from "@/schemas/numeric.schema";

export const UpdateProductFormSchema = z.object({
  id: z.string({ error: "ID de producto requerido" }),
  name: z.string().trim().min(2, "El nombre es requerido"),
  type: z.string().trim().min(2, "El tipo es requerido"),
  stock: numericSchema("Stock").pipe(z.int().nonnegative()),
  price: numericSchema("Precio").pipe(z.number().nonnegative()),
});

export type UpdateProductFormValues = z.input<typeof UpdateProductFormSchema>;

export const UpdateProductInputSchema = UpdateProductFormSchema.extend({
  stock: z
    .number({ error: "El stock debe ser un número" })
    .int({ error: "El stock debe ser un número entero" })
    .nonnegative("El stock no puede ser negativo"),
  price: z
    .number({ error: "El precio debe ser un número" })
    .nonnegative("El precio no puede ser negativo")
    .transform((val) => Math.round(val * 100)),
});

export type UpdateProductInput = z.input<typeof UpdateProductInputSchema>;
export type UpdateProductParsedInput = z.infer<typeof UpdateProductInputSchema>;

export const UpdateProductResponseSchema = z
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

export type UpdateProductResponse = z.infer<typeof UpdateProductResponseSchema>;
export type UpdateProductSuccessData = Extract<
  UpdateProductResponse,
  { data: unknown }
>["data"];
