import {
  createTypedJsonRoute,
  typedJsonResponse,
  RouteConfig,
} from "@/lib/api";
import { getServerSession } from "next-auth";
import { searchCustomersService } from "@/features/customers/services/search.service";
import { CustomerSearchResponse } from "@/features/customers/schemas/search.schema";

type CustomerSearchConfig = RouteConfig<CustomerSearchResponse>;

export const GET = createTypedJsonRoute<CustomerSearchConfig>(async (req) => {
  const session = await getServerSession();
  if (!session) return typedJsonResponse({ error: "No autorizado" }, 401);

  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q") || "";

  const result = await searchCustomersService(query);

  if (result.isErr()) {
    return typedJsonResponse({ error: result.error }, 500);
  }

  return typedJsonResponse(result.value);
});
