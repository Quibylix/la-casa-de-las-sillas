import { ResultAsync, err, ok, errAsync } from "neverthrow";
import {
  CustomerSearchInputSchema,
  CustomerSearchInput,
  CustomerSearchResponseSchema,
  CustomerSearchSuccessData,
} from "../schemas/search.schema";

export const searchCustomersApi = (
  input: CustomerSearchInput,
): ResultAsync<CustomerSearchSuccessData, string> => {
  const validationInput = CustomerSearchInputSchema.safeParse(input);
  if (!validationInput.success) {
    return errAsync("Parámetros de búsqueda inválidos");
  }

  return ResultAsync.fromThrowable(
    async () => {
      const res = await fetch(
        `/api/customers/search?q=${encodeURIComponent(validationInput.data.q)}`,
        {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        },
      );
      return await res.json();
    },
    (error) => (error instanceof Error ? error.message : "Error de red"),
  )().andThen((json) => {
    const result = CustomerSearchResponseSchema.safeParse(json);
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
