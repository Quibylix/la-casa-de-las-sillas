import { createStandardRoute, typedJsonResponse, RouteConfig } from "@/lib/api";
import { getServerSession } from "next-auth";
import { deleteProductService } from "@/features/products/services/delete-product.service";
import {
  DeleteProductInputSchema,
  DeleteProductResponse,
} from "@/features/products/schemas/delete-product.schema";

type DeleteProductConfig = RouteConfig<DeleteProductResponse>;

export const DELETE = createStandardRoute<DeleteProductConfig>(async (req) => {
  const session = await getServerSession();
  if (!session) return typedJsonResponse({ error: "No autorizado" }, 401);

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  const validation = DeleteProductInputSchema.safeParse({ id });

  if (!validation.success) {
    return typedJsonResponse({ error: "ID de producto inválido" }, 400);
  }

  const result = await deleteProductService(validation.data);

  if (result.isErr()) {
    return typedJsonResponse({ error: result.error }, 500);
  }

  return typedJsonResponse(result.value);
});
