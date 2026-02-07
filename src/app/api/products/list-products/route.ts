import { createStandardRoute, typedJsonResponse, RouteConfig } from "@/lib/api";
import { getServerSession } from "next-auth";
import { listProductsService } from "@/features/products/services/list-products.service";
import { ListProductsResponse } from "@/features/products/schemas/list-products.schema";

type ListProductsConfig = RouteConfig<ListProductsResponse>;

export const GET = createStandardRoute<ListProductsConfig>(async () => {
  const session = await getServerSession();
  if (!session) return typedJsonResponse({ error: "No autorizado" }, 401);

  const result = await listProductsService();

  if (result.isErr()) {
    return typedJsonResponse({ error: result.error }, 500);
  }

  return typedJsonResponse(result.value);
});
