import { z } from "zod";

export const UpdateFeesFormSchema = z.object({
  lateFee: z.number().nonnegative(),
  damageFee: z.number().nonnegative(),
});

export type UpdateFeesFormValues = z.infer<typeof UpdateFeesFormSchema>;

export const UpdateFeesInputSchema = z.object({
  orderId: z.string(),
  lateFee: z.number().int().nonnegative(),
  damageFee: z.number().int().nonnegative(),
});

export type UpdateFeesInput = z.input<typeof UpdateFeesInputSchema>;
export type UpdateFeesParsedInput = z.infer<typeof UpdateFeesInputSchema>;

export const UpdateFeesResponseSchema = z
  .object({
    data: z.object({
      success: z.boolean(),
      lateFee: z.number().int().nonnegative(),
      damageFee: z.number().int().nonnegative(),
    }),
  })
  .or(
    z.object({
      error: z.string(),
    }),
  );

export type UpdateFeesResponse = z.infer<typeof UpdateFeesResponseSchema>;
export type UpdateFeesSuccessData = Extract<
  UpdateFeesResponse,
  { data: unknown }
>["data"];
