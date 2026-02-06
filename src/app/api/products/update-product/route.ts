import { createStandardRoute, typedJsonResponse, RouteConfig } from "@/lib/api";
import { getServerSession } from "next-auth";
import { updateProductService } from "@/features/products/services/update-product.service";
import {
  UpdateProductInputSchema,
  UpdateProductResponse,
} from "@/features/products/schemas/update-product.schema";

type UpdateProductConfig = RouteConfig<UpdateProductResponse>;

export const PUT = createStandardRoute<UpdateProductConfig>(async (req) => {
  const session = await getServerSession();
  if (!session) return typedJsonResponse({ error: "No autorizado" }, 401);

  const body = await req.json();
  const validation = UpdateProductInputSchema.safeParse(body);

  if (!validation.success) {
    return typedJsonResponse({ error: "Datos de solicitud inválidos" }, 400);
  }

  const result = await updateProductService(validation.data);

  if (result.isErr()) {
    return typedJsonResponse({ error: result.error }, 500);
  }

  return typedJsonResponse(result.value);
});
