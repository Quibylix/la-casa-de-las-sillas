import { ResultAsync, err, ok, errAsync } from "neverthrow";
import {
  UpdateOrderStatusInputSchema,
  UpdateOrderStatusInput,
  UpdateOrderStatusResponseSchema,
  UpdateOrderStatusSuccessData,
} from "../schemas/update-order-status.schema";

export const updateOrderStatusApi = (
  input: UpdateOrderStatusInput,
): ResultAsync<UpdateOrderStatusSuccessData, string> => {
  const validationInput = UpdateOrderStatusInputSchema.safeParse(input);
  if (!validationInput.success) {
    return errAsync("Datos de cambio de estado inválidos");
  }

  return ResultAsync.fromThrowable(
    async () => {
      const res = await fetch("/api/orders/update-status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      return await res.json();
    },
    (error) => (error instanceof Error ? error.message : "Error de red"),
  )().andThen((json) => {
    const result = UpdateOrderStatusResponseSchema.safeParse(json);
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
