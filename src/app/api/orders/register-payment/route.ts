import { createStandardRoute, typedJsonResponse, RouteConfig } from "@/lib/api";
import { getServerSession } from "next-auth";
import { registerPaymentService } from "@/features/orders/services/register-payment.service";
import {
  RegisterPaymentInputSchema,
  RegisterPaymentResponse,
} from "@/features/orders/schemas/register-payment.schema";

type RegisterPaymentConfig = RouteConfig<RegisterPaymentResponse>;

export const POST = createStandardRoute<RegisterPaymentConfig>(async (req) => {
  const session = await getServerSession();
  if (!session) return typedJsonResponse({ error: "No autorizado" }, 401);

  const body = await req.json();
  const validation = RegisterPaymentInputSchema.safeParse(body);

  if (!validation.success) {
    return typedJsonResponse({ error: "Datos de solicitud inválidos" }, 400);
  }

  const result = await registerPaymentService(validation.data);

  if (result.isErr()) {
    return typedJsonResponse({ error: result.error }, 500);
  }

  return typedJsonResponse(result.value);
});
