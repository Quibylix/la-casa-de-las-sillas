import { createStandardRoute, typedJsonResponse, RouteConfig } from "@/lib/api";
import { getServerSession } from "next-auth";
import { getProductTypesService } from "@/features/products/services/get-product-types.service";
import { GetProductTypesResponse } from "@/features/products/schemas/get-product-types.schema";

type GetTypesConfig = RouteConfig<GetProductTypesResponse>;

export const GET = createStandardRoute<GetTypesConfig>(async () => {
  const session = await getServerSession();
  if (!session) return typedJsonResponse({ error: "No autorizado" }, 401);

  const result = await getProductTypesService();

  if (result.isErr()) {
    return typedJsonResponse({ error: result.error }, 500);
  }

  return typedJsonResponse(result.value);
});
