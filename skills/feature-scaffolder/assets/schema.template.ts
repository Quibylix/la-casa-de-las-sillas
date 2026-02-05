import { z } from "zod";

export const {{Name}}InputSchema = z.object({
  // Add fields here
});

export type {{Name}}Input = z.infer<typeof {{Name}}InputSchema>;

export const {{Name}}ResponseSchema = z
  .object({
    data: z.object({
      // Add success data fields here
    }),
  })
  .or(
    z.object({
      error: z.string(),
    }),
  );

export type {{Name}}Response = z.infer<typeof {{Name}}ResponseSchema>;