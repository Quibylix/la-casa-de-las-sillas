import { z } from "zod";

export const {{Name}}Schema = z.object({
  // Define your schema here
});

export type {{Name}}Type = z.infer<typeof {{Name}}Schema>;
