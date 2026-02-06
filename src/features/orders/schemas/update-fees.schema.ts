import { z } from "zod";
import { numericSchema } from "@/schemas/numeric.schema";

export const UpdateFeesFormSchema = z.object({
  lateFee: numericSchema("Recargo por Retraso").pipe(z.number().nonnegative()),
  damageFee: numericSchema("Recargo por Daños").pipe(z.number().nonnegative()),
});

export type UpdateFeesFormValues = z.infer<typeof UpdateFeesFormSchema>;

export const UpdateFeesInputSchema = z.object({
  orderId: z.string(),
  lateFee: z.int().nonnegative(),
  damageFee: z.int().nonnegative(),
});

export type UpdateFeesInput = z.input<typeof UpdateFeesInputSchema>;
export type UpdateFeesParsedInput = z.infer<typeof UpdateFeesInputSchema>;

export const UpdateFeesResponseSchema = z
  .object({
    data: z.object({
      success: z.boolean(),
      lateFee: z.int().nonnegative(),
      damageFee: z.int().nonnegative(),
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
