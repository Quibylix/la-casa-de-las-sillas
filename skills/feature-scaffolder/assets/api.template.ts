import { createTypedJsonRoute, typedJsonResponse, RouteConfig } from "@/lib/api";
import { getServerSession } from "next-auth";
import { {{name}}Service } from "@/features/{{group}}/services/{{kebab}}.service";
import { {{Name}}Schema, {{Name}}ResponseSchema } from "@/features/{{group}}/schemas/{{kebab}}.schema";
import { z } from "zod";

type {{Name}}Config = RouteConfig<z.infer<typeof {{Name}}ResponseSchema>>;

export const POST = createTypedJsonRoute<{{Name}}Config>(async (req) => {
  const session = await getServerSession();
  if (!session) return typedJsonResponse({ error: "Unauthorized" }, 401);

  const body = await req.json();
  const validation = {{Name}}Schema.safeParse(body);
  if (!validation.success) return typedJsonResponse({ error: "Invalid request data" }, 400);

  const result = await {{name}}Service(validation.data);

  if (result.isErr()) {
    return typedJsonResponse({ error: result.error }, 500);
  }

  return typedJsonResponse(result.value);
});