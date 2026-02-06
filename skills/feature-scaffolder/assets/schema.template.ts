import { z } from "zod";

export const {{Name}}FormSchema = z.object({
  // Add UI fields here (e.g. native Dates)
});

export type {{Name}}FormValues = z.infer<typeof {{Name}}FormSchema>;

export const {{Name}}InputSchema = {{Name}}FormSchema.extend({
  // Add API fields or transformations here
  // e.g. someDate: z.string().transform(d => new Date(d))
});

export type {{Name}}Input = z.input<typeof {{Name}}InputSchema>;
export type {{Name}}ParsedInput = z.infer<typeof {{Name}}InputSchema>;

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
export type {{Name}}SuccessData = Extract<{{Name}}Response, { data: unknown }>["data"];
