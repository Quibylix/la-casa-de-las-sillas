import { db } from "@/lib/db";
import { ResultAsync } from "neverthrow";
import {
  UpdateOrderStatusParsedInput,
  UpdateOrderStatusResponse,
} from "../schemas/update-order-status.schema";
import { OrderStatus } from "@/lib/db/types";

export const updateOrderStatusService = (
  data: UpdateOrderStatusParsedInput,
) => {
  return ResultAsync.fromThrowable(
    async (): Promise<UpdateOrderStatusResponse> => {
      const order = await db.order.findUnique({
        where: { id: data.id },
        select: {
          status: true,
          totalPrice: true,
          lateFee: true,
          damageFee: true,
          totalPaid: true,
        },
      });

      if (!order) throw new Error("Orden no encontrada");

      if (data.status === OrderStatus.RETURNED) {
        const finalTotal = order.totalPrice + order.lateFee + order.damageFee;
        if (order.totalPaid < finalTotal) {
          throw new Error(
            "No se puede marcar como devuelta si hay saldo pendiente. Registre el pago primero.",
          );
        }
      }

      if (
        data.status === OrderStatus.CANCELLED &&
        (order.status === OrderStatus.RETURNED ||
          order.status === OrderStatus.RETURNED_WITH_ISSUES)
      ) {
        throw new Error(
          "No se puede cancelar una orden que ya ha sido devuelta",
        );
      }

      await db.order.update({
        where: { id: data.id },
        data: { status: data.status },
      });

      return { data: { success: true } };
    },
    (error) =>
      error instanceof Error ? error.message : "Error al actualizar el estado",
  )();
};
