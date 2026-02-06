import { createStandardRoute, typedJsonResponse, RouteConfig } from "@/lib/api";
import { getServerSession } from "next-auth";
import { updateOrderStatusService } from "@/features/orders/services/update-order-status.service";
import {
  UpdateOrderStatusInputSchema,
  UpdateOrderStatusResponse,
} from "@/features/orders/schemas/update-order-status.schema";

type UpdateStatusConfig = RouteConfig<UpdateOrderStatusResponse>;

export const PATCH = createStandardRoute<UpdateStatusConfig>(async (req) => {
  const session = await getServerSession();
  if (!session) return typedJsonResponse({ error: "No autorizado" }, 401);

  const body = await req.json();
  const validation = UpdateOrderStatusInputSchema.safeParse(body);

  if (!validation.success) {
    return typedJsonResponse({ error: "Datos de solicitud inválidos" }, 400);
  }

  const result = await updateOrderStatusService(validation.data);

  if (result.isErr()) {
    return typedJsonResponse({ error: result.error }, 500);
  }

  return typedJsonResponse(result.value);
});
