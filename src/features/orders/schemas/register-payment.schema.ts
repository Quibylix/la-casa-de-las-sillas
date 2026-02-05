import { z } from "zod";

export const RegisterPaymentSchema = z.object({
  orderId: z.string(),
  amount: z.int().positive("El monto debe ser mayor a 0"),
});

export type RegisterPaymentInput = z.infer<typeof RegisterPaymentSchema>;

export const RegisterPaymentResponseSchema = z.object({
  success: z.boolean(),
  newTotalPaid: z.int(),
});

export type RegisterPaymentResponse = z.infer<
  typeof RegisterPaymentResponseSchema
>;
