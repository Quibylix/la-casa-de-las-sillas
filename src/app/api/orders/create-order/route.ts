import { createStandardRoute, typedJsonResponse, RouteConfig } from "@/lib/api";
import { getServerSession } from "next-auth";
import { createOrderService } from "@/features/orders/services/create-order.service";
import {
  CreateOrderInputSchema,
  CreateOrderResponse,
} from "@/features/orders/schemas/create-order.schema";

type CreateOrderConfig = RouteConfig<CreateOrderResponse>;

export const POST = createStandardRoute<CreateOrderConfig>(async (req) => {
  const session = await getServerSession();
  if (!session) return typedJsonResponse({ error: "No autorizado" }, 401);

  const body = await req.json();

  const validation = CreateOrderInputSchema.safeParse(body);
  if (!validation.success)
    return typedJsonResponse({ error: "Datos de solicitud inválidos" }, 400);

  const result = await createOrderService(validation.data);

  if (result.isErr()) {
    return typedJsonResponse({ error: result.error }, 500);
  }

  return typedJsonResponse(result.value);
});
