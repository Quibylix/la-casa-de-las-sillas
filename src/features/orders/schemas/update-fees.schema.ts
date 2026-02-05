import { z } from "zod";

export const UpdateFeesSchema = z.object({
  orderId: z.string(),
  lateFee: z.int().nonnegative(),
  damageFee: z.int().nonnegative(),
});

export type UpdateFeesInput = z.infer<typeof UpdateFeesSchema>;

export const UpdateFeesResponseSchema = z.object({
  success: z.boolean(),
  lateFee: z.int().nonnegative(),
  damageFee: z.int().nonnegative(),
});

export type UpdateFeesResponse = z.infer<typeof UpdateFeesResponseSchema>;
