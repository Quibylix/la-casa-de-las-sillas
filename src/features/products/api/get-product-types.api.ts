import { ResultAsync, err, ok } from "neverthrow";
import {
  GetProductTypesResponseSchema,
  GetProductTypesSuccessData,
} from "../schemas/get-product-types.schema";

export const getProductTypesApi = (): ResultAsync<
  GetProductTypesSuccessData,
  string
> => {
  return ResultAsync.fromThrowable(
    async () => {
      const res = await fetch("/api/products/get-types", {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });
      return await res.json();
    },
    (error) => (error instanceof Error ? error.message : "Error de red"),
  )().andThen((json) => {
    const result = GetProductTypesResponseSchema.safeParse(json);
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
