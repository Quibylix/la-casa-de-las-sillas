import { createStandardRoute, typedJsonResponse, RouteConfig } from "@/lib/api";
import { getServerSession } from "next-auth";
import { {{name}}Service } from "@/features/{{group}}/services/{{kebab}}.service";
import { {{Name}}InputSchema, {{Name}}Response } from "@/features/{{group}}/schemas/{{kebab}}.schema";

type {{Name}}Config = RouteConfig<{{Name}}Response>;

export const POST = createStandardRoute<{{Name}}Config>(async (req) => {
  const session = await getServerSession();
  if (!session) return typedJsonResponse({ error: "No autorizado" }, 401);

  const body = await req.json();
  const validation = {{Name}}InputSchema.safeParse(body);
  if (!validation.success) return typedJsonResponse({ error: "Datos de solicitud inválidos" }, 400);

  const result = await {{name}}Service(validation.data);

  if (result.isErr()) {
    return typedJsonResponse({ error: result.error }, 500);
  }

  return typedJsonResponse(result.value);
});