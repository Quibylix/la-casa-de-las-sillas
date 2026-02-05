import { z } from "zod";

export const CustomerSearchResponseSchema = z.array(
  z.object({
    id: z.string(),
    name: z.string(),
    contact: z.string(),
  }),
);

export type CustomerSearchResponse = z.infer<
  typeof CustomerSearchResponseSchema
>;
