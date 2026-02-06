import { ResultAsync, err, ok, errAsync } from "neverthrow";
import {
  UpdateProductInputSchema,
  UpdateProductInput,
  UpdateProductResponseSchema,
  UpdateProductSuccessData,
} from "../schemas/update-product.schema";

export const updateProductApi = (
  input: UpdateProductInput,
): ResultAsync<UpdateProductSuccessData, string> => {
  const validationInput = UpdateProductInputSchema.safeParse(input);
  if (!validationInput.success) {
    return errAsync("Datos de producto inválidos");
  }

  return ResultAsync.fromThrowable(
    async () => {
      const res = await fetch("/api/products/update-product", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      return await res.json();
    },
    (error) => (error instanceof Error ? error.message : "Error de red"),
  )().andThen((json) => {
    const result = UpdateProductResponseSchema.safeParse(json);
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
