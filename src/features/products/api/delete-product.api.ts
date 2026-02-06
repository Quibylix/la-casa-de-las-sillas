import { ResultAsync, err, ok, errAsync } from "neverthrow";
import {
  DeleteProductInputSchema,
  DeleteProductInput,
  DeleteProductResponseSchema,
  DeleteProductSuccessData,
} from "../schemas/delete-product.schema";

export const deleteProductApi = (
  input: DeleteProductInput,
): ResultAsync<DeleteProductSuccessData, string> => {
  const validationInput = DeleteProductInputSchema.safeParse(input);
  if (!validationInput.success) {
    return errAsync("ID de producto inválido");
  }

  return ResultAsync.fromThrowable(
    async () => {
      const res = await fetch(
        `/api/products/delete-product?id=${encodeURIComponent(input.id)}`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
        },
      );
      return await res.json();
    },
    (error) => (error instanceof Error ? error.message : "Error de red"),
  )().andThen((json) => {
    const result = DeleteProductResponseSchema.safeParse(json);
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
