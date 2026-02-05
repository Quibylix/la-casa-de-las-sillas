import { ResultAsync, err, ok } from "neverthrow";
import { 
  {{Name}}InputSchema, 
  {{Name}}Input, 
  {{Name}}ResponseSchema,
  {{Name}}Response 
} from "../schemas/{{kebab}}.schema";

export const {{name}}Api = (input: {{Name}}Input): ResultAsync<NonNullable<{{Name}}Response["data"]>, string> => {
  // 1. Validate Input
  const validationInput = {{Name}}InputSchema.safeParse(input);
  if (!validationInput.success) {
    return ResultAsync.fromErr("Datos de entrada inválidos");
  }

  // 2. Fetch and Validate Response
  return ResultAsync.fromThrowable(
    async () => {
      const res = await fetch("/api/{{group}}/{{kebab}}", {
        method: "POST", // Change if needed
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validationInput.data),
      });
      return await res.json();
    },
    (error) => (error instanceof Error ? error.message : "Error de red")
  )()
    .andThen((json) => {
      const result = {{Name}}ResponseSchema.safeParse(json);
      if (!result.success) {
        return err("Respuesta del servidor con formato inválido");
      }
      
      const response = result.data;
      if ("error" in response) {
        return err(response.error);
      }
      
      return ok(response.data);
    });
};
