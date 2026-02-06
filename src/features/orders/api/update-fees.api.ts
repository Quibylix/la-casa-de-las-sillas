import { ResultAsync, err, ok, errAsync } from "neverthrow";
import {
  UpdateFeesInputSchema,
  UpdateFeesInput,
  UpdateFeesResponseSchema,
  UpdateFeesSuccessData,
} from "../schemas/update-fees.schema";

export const updateFeesApi = (
  input: UpdateFeesInput,
): ResultAsync<UpdateFeesSuccessData, string> => {
  const validationInput = UpdateFeesInputSchema.safeParse(input);
  if (!validationInput.success) {
    return errAsync("Datos de recargos inválidos");
  }

  return ResultAsync.fromThrowable(
    async () => {
      const res = await fetch("/api/orders/update-fees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      return await res.json();
    },
    (error) => (error instanceof Error ? error.message : "Error de red"),
  )().andThen((json) => {
    const result = UpdateFeesResponseSchema.safeParse(json);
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
