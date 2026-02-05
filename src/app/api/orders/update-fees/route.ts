import {
  createTypedJsonRoute,
  typedJsonResponse,
  RouteConfig,
} from "@/lib/api";
import { getServerSession } from "next-auth";
import { updateFeesService } from "@/features/orders/services/update-fees.service";
import {
  UpdateFeesSchema,
  UpdateFeesResponse,
} from "@/features/orders/schemas/update-fees.schema";

type UpdateFeesConfig = RouteConfig<UpdateFeesResponse>;

export const POST = createTypedJsonRoute<UpdateFeesConfig>(async (req) => {
  const session = await getServerSession();
  if (!session) return typedJsonResponse({ error: "No autorizado" }, 401);

  const body = await req.json();
  const validation = UpdateFeesSchema.safeParse(body);

  if (!validation.success) {
    return typedJsonResponse({ error: "Datos de solicitud inválidos" }, 400);
  }

  const result = await updateFeesService(validation.data);

  if (result.isErr()) {
    return typedJsonResponse({ error: result.error }, 500);
  }

  return typedJsonResponse(result.value);
});
