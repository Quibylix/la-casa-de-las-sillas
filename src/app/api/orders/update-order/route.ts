import { createStandardRoute, typedJsonResponse, RouteConfig } from "@/lib/api";
import { getServerSession } from "next-auth";
import { updateOrderService } from "@/features/orders/services/update-order.service";
import {
  UpdateOrderInputSchema,
  UpdateOrderResponse,
} from "@/features/orders/schemas/update-order.schema";

type UpdateOrderConfig = RouteConfig<UpdateOrderResponse>;

export const PUT = createStandardRoute<UpdateOrderConfig>(async (req) => {
  const session = await getServerSession();
  if (!session) return typedJsonResponse({ error: "No autorizado" }, 401);

  const body = await req.json();

  const validation = UpdateOrderInputSchema.safeParse(body);
  if (!validation.success) {
    return typedJsonResponse({ error: "Datos de solicitud inválidos" }, 400);
  }

  const result = await updateOrderService(validation.data);

  if (result.isErr()) {
    return typedJsonResponse({ error: result.error }, 500);
  }

  return typedJsonResponse(result.value);
});
