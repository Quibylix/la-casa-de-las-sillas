import { z } from "zod";
import { numericSchema } from "@/schemas/numeric.schema";

export const RegisterPaymentFormSchema = z.object({
  amount: numericSchema("El monto").pipe(
    z.number().min(0.01, "El monto debe ser mayor a 0"),
  ),
});

export type RegisterPaymentFormValues = z.infer<
  typeof RegisterPaymentFormSchema
>;

export const RegisterPaymentInputSchema = z.object({
  orderId: z.string(),
  amount: z.int().min(1, "El monto debe ser mayor a 0"),
});

export type RegisterPaymentInput = z.input<typeof RegisterPaymentInputSchema>;
export type RegisterPaymentParsedInput = z.infer<
  typeof RegisterPaymentInputSchema
>;

export const RegisterPaymentResponseSchema = z
  .object({
    data: z.object({
      success: z.boolean(),
      newTotalPaid: z.number(),
    }),
  })
  .or(
    z.object({
      error: z.string(),
    }),
  );

export type RegisterPaymentResponse = z.infer<
  typeof RegisterPaymentResponseSchema
>;
export type RegisterPaymentSuccessData = Extract<
  RegisterPaymentResponse,
  { data: unknown }
>["data"];
