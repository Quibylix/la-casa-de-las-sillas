import { createStandardRoute, typedJsonResponse, RouteConfig } from "@/lib/api";
import { getServerSession } from "next-auth";
import { createProductService } from "@/features/products/services/create-product.service";
import {
  CreateProductInputSchema,
  CreateProductResponse,
} from "@/features/products/schemas/create-product.schema";

type CreateProductConfig = RouteConfig<CreateProductResponse>;

export const POST = createStandardRoute<CreateProductConfig>(async (req) => {
  const session = await getServerSession();
  if (!session) return typedJsonResponse({ error: "No autorizado" }, 401);

  const body = await req.json();
  const validation = CreateProductInputSchema.safeParse(body);

  if (!validation.success) {
    return typedJsonResponse({ error: "Datos de solicitud inválidos" }, 400);
  }

  const result = await createProductService(validation.data);

  if (result.isErr()) {
    return typedJsonResponse({ error: result.error }, 500);
  }

  return typedJsonResponse(result.value);
});
