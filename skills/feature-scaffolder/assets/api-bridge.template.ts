import { ResultAsync, err, ok, errAsync } from "neverthrow";
import { 
  {{Name}}InputSchema, 
  {{Name}}Input, 
  {{Name}}ResponseSchema,
  {{Name}}SuccessData 
} from "../schemas/{{kebab}}.schema";

export const {{name}}Api = (input: {{Name}}Input): ResultAsync<{{Name}}SuccessData, string> => {
  // 1. Validate Input
  const validationInput = {{Name}}InputSchema.safeParse(input);
  if (!validationInput.success) {
    return errAsync("Datos de entrada inválidos");
  }

  // 2. Fetch and Validate Response
  return ResultAsync.fromThrowable(
    async () => {
      const res = await fetch("/api/{{group}}/{{kebab}}", {
        method: "POST", // Change if needed
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      return await res.json();
    },
    (error) => (error instanceof Error ? error.message : "Error de red")
  )()
    .andThen((json) => {
      const result = {{Name}}ResponseSchema.safeParse(json);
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