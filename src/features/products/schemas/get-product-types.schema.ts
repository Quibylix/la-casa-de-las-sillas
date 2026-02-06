import { z } from "zod";

export const GetProductTypesResponseSchema = z
  .object({
    data: z.array(z.string()),
  })
  .or(
    z.object({
      error: z.string(),
    }),
  );

export type GetProductTypesResponse = z.infer<
  typeof GetProductTypesResponseSchema
>;
export type GetProductTypesSuccessData = Extract<
  GetProductTypesResponse,
  { data: unknown }
>["data"];
