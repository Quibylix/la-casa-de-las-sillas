import { db } from "@/lib/db";
import { ResultAsync } from "neverthrow";

export const {{name}}Service = (data: unknown) => {
  return ResultAsync.fromThrowable(
    async () => {
      // Implement business logic here
      return { success: true };
    },
    (error) => (error instanceof Error ? error.message : "Unknown error")
  )();
};
