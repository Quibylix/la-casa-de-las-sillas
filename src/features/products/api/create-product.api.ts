import { ResultAsync, err, ok, errAsync } from "neverthrow";
import {
  CreateProductInputSchema,
  CreateProductInput,
  CreateProductResponseSchema,
  CreateProductSuccessData,
} from "../schemas/create-product.schema";

export const createProductApi = (
  input: CreateProductInput,
): ResultAsync<CreateProductSuccessData, string> => {
  const validationInput = CreateProductInputSchema.safeParse(input);
  if (!validationInput.success) {
    return errAsync("Datos de producto inválidos");
  }

  return ResultAsync.fromThrowable(
    async () => {
      const res = await fetch("/api/products/create-product", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      return await res.json();
    },
    (error) => (error instanceof Error ? error.message : "Error de red"),
  )().andThen((json) => {
    const result = CreateProductResponseSchema.safeParse(json);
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
