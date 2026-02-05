import {
  createTypedJsonRoute,
  typedJsonResponse,
  RouteConfig,
} from "@/lib/api";
import { getServerSession } from "next-auth";
import { updateOrderService } from "@/features/orders/services/update-order.service";
import {
  UpdateOrderSchema,
  UpdateOrderResponse,
} from "@/features/orders/schemas/update-order.schema";

type UpdateOrderConfig = RouteConfig<UpdateOrderResponse>;

export const PUT = createTypedJsonRoute<UpdateOrderConfig>(async (req) => {
  const session = await getServerSession();
  if (!session) return typedJsonResponse({ error: "No autorizado" }, 401);

  const body = await req.json();

  if (typeof body !== "object" || body === null) {
    return typedJsonResponse({ error: "Cuerpo de solicitud inválido" }, 400);
  }

  if (body.pickupDate && typeof body.pickupDate === "string") {
    body.pickupDate = new Date(body.pickupDate);
  }

  const validation = UpdateOrderSchema.safeParse(body);

  if (!validation.success) {
    return typedJsonResponse({ error: "Datos de solicitud inválidos" }, 400);
  }

  const result = await updateOrderService(validation.data);

  if (result.isErr()) {
    return typedJsonResponse({ error: result.error }, 500);
  }

  return typedJsonResponse(result.value);
});
