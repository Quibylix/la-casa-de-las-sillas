import { ResultAsync, err, ok, errAsync } from "neverthrow";
import {
  UpdateOrderInputSchema,
  UpdateOrderInput,
  UpdateOrderResponseSchema,
  UpdateOrderSuccessData,
} from "../schemas/update-order.schema";

export const updateOrderApi = (
  input: UpdateOrderInput,
): ResultAsync<UpdateOrderSuccessData, string> => {
  const validationInput = UpdateOrderInputSchema.safeParse(input);
  if (!validationInput.success) {
    return errAsync("Datos de actualización inválidos");
  }

  return ResultAsync.fromThrowable(
    async () => {
      const res = await fetch("/api/orders/update-order", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      return await res.json();
    },
    (error) => (error instanceof Error ? error.message : "Error de red"),
  )().andThen((json) => {
    const result = UpdateOrderResponseSchema.safeParse(json);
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
