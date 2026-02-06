import { ResultAsync, err, ok, errAsync } from "neverthrow";
import {
  RegisterPaymentInputSchema,
  RegisterPaymentInput,
  RegisterPaymentResponseSchema,
  RegisterPaymentSuccessData,
} from "../schemas/register-payment.schema";

export const registerPaymentApi = (
  input: RegisterPaymentInput,
): ResultAsync<RegisterPaymentSuccessData, string> => {
  const validationInput = RegisterPaymentInputSchema.safeParse(input);
  if (!validationInput.success) {
    return errAsync("Datos de pago inválidos");
  }

  return ResultAsync.fromThrowable(
    async () => {
      const res = await fetch("/api/orders/register-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      return await res.json();
    },
    (error) => (error instanceof Error ? error.message : "Error de red"),
  )().andThen((json) => {
    const result = RegisterPaymentResponseSchema.safeParse(json);
    if (!result.success) {
      console.error("Schema validation failed:", result.error);
      return err("Respuesta del servidor con formato inválido");
    }

    const response = result.data;
    if ("error" in response) {
      return err(response.error);
    }

    return ok(response.data);
  });
};
