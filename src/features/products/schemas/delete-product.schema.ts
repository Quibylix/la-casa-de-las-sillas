import { z } from "zod";

export const DeleteProductInputSchema = z.object({
  id: z.string({ error: "ID de producto requerido" }),
});

export type DeleteProductInput = z.input<typeof DeleteProductInputSchema>;
export type DeleteProductParsedInput = z.infer<typeof DeleteProductInputSchema>;

export const DeleteProductResponseSchema = z
  .object({
    data: z.object({
      success: z.boolean(),
    }),
  })
  .or(
    z.object({
      error: z.string(),
    }),
  );

export type DeleteProductResponse = z.infer<typeof DeleteProductResponseSchema>;
export type DeleteProductSuccessData = Extract<
  DeleteProductResponse,
  { data: unknown }
>["data"];
