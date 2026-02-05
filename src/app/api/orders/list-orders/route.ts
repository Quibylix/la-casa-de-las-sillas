import {
  createTypedJsonRoute,
  typedJsonResponse,
  RouteConfig,
} from "@/lib/api";
import { getServerSession } from "next-auth";
import { listOrdersService } from "@/features/orders/services/list-orders.service";
import { OrderListItem } from "@/features/orders/schemas/list-orders.schema";

type ListOrdersConfig = RouteConfig<OrderListItem[]>;

export const GET = createTypedJsonRoute<ListOrdersConfig>(async () => {
  const session = await getServerSession();
  if (!session) return typedJsonResponse({ error: "No autorizado" }, 401);

  const result = await listOrdersService();

  if (result.isErr()) {
    return typedJsonResponse({ error: result.error }, 500);
  }

  return typedJsonResponse(result.value);
});
