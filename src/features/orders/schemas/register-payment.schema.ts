import { z } from "zod";
import { numericSchema } from "@/schemas/numeric.schema";

export const RegisterPaymentFormSchema = z.object({
  amount: numericSchema("El monto").pipe(
    z
      .number({ error: "El monto debe ser un número" })
      .min(0.01, "El monto debe ser mayor a 0"),
  ),
});

export type RegisterPaymentFormValues = z.input<
  typeof RegisterPaymentFormSchema
>;

export const RegisterPaymentInputSchema = z.object({
  orderId: z.string({ error: "ID de orden requerido" }),
  amount: z
    .int({ error: "El monto debe ser un número entero" })
    .min(1, "El monto debe ser mayor a 0"),
});

export type RegisterPaymentInput = z.input<typeof RegisterPaymentInputSchema>;
export type RegisterPaymentParsedInput = z.infer<
  typeof RegisterPaymentInputSchema
>;

export const RegisterPaymentResponseSchema = z
  .object({
    data: z.object({
      success: z.boolean(),
      newTotalPaid: z.int({ error: "Total pagado debe ser entero" }),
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
