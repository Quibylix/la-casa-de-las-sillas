import { ResultAsync, err, ok, errAsync } from "neverthrow";
import {
  CreateOrderInputSchema,
  CreateOrderInput,
  CreateOrderResponseSchema,
  CreateOrderSuccessData,
} from "../schemas/create-order.schema";

export const createOrderApi = (
  input: CreateOrderInput,
): ResultAsync<CreateOrderSuccessData, string> => {
  const validationInput = CreateOrderInputSchema.safeParse(input);
  if (!validationInput.success) {
    return errAsync("Datos de orden inválidos");
  }

  return ResultAsync.fromThrowable(
    async () => {
      const res = await fetch("/api/orders/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input satisfies CreateOrderInput),
      });
      return await res.json();
    },
    (error) => (error instanceof Error ? error.message : "Error de red"),
  )().andThen((json) => {
    const result = CreateOrderResponseSchema.safeParse(json);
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
