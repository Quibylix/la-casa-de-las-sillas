import { db } from "@/lib/db";
import { ResultAsync } from "neverthrow";
import { {{Name}}ParsedInput, {{Name}}Response } from "../schemas/{{kebab}}.schema";

export const {{name}}Service = (data: {{Name}}ParsedInput) => {
  return ResultAsync.fromThrowable(
    async (): Promise<{{Name}}Response> => {
      // Add business logic here
      return { data: { /* result */ } };
    },
    (error) =>
      error instanceof Error ? error.message : "Error en la operación",
  )();
};