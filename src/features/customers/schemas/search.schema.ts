import { z } from "zod";

export const CustomerSearchInputSchema = z.object({
  q: z.string().trim(),
});

export type CustomerSearchInput = z.infer<typeof CustomerSearchInputSchema>;

export const CustomerSearchResponseSchema = z
  .object({
    data: z.array(
      z.object({
        id: z.string(),
        name: z.string(),
        contact: z.string(),
      }),
    ),
  })
  .or(
    z.object({
      error: z.string(),
    }),
  );

export type CustomerSearchResponse = z.infer<
  typeof CustomerSearchResponseSchema
>;
export type CustomerSearchSuccessData = Extract<
  CustomerSearchResponse,
  { data: unknown }
>["data"];
