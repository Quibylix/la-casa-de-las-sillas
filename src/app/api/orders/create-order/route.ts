import {
  createTypedJsonRoute,
  typedJsonResponse,
  RouteConfig,
} from "@/lib/api";
import { getServerSession } from "next-auth";
import { createOrderService } from "@/features/orders/services/create-order.service";
import {
  createOrderSchema,
  CreateOrderResponse,
} from "@/features/orders/schemas/create-order.schema";
import { z } from "zod";

type CreateOrderConfig = RouteConfig<CreateOrderResponse>;

export const POST = createTypedJsonRoute<CreateOrderConfig>(async (req) => {
  const session = await getServerSession();
  if (!session) return typedJsonResponse({ error: "No autorizado" }, 401);

  const body = await req.json();

  const isValidBody = z
    .object({ pickupDate: z.string() })
    .partial()
    .safeParse(body).success;
  if (!isValidBody) {
    return typedJsonResponse({ error: "Cuerpo de solicitud inválido" }, 400);
  }

  body.pickupDate = new Date(body.pickupDate);

  const validation = createOrderSchema.safeParse(body);
  if (!validation.success) {
    return typedJsonResponse({ error: "Datos de solicitud inválidos" }, 400);
  }

  const result = await createOrderService(validation.data);

  if (result.isErr()) {
    return typedJsonResponse({ error: result.error }, 500);
  }

  return typedJsonResponse(result.value);
});
