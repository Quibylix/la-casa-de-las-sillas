import { db } from "@/lib/db";
import { ResultAsync } from "neverthrow";
import { UpdateOrderStatusInput } from "../schemas/update-order-status.schema";
import { OrderStatus } from "@/lib/db/types";

export const updateOrderStatusService = (data: UpdateOrderStatusInput) => {
  return ResultAsync.fromThrowable(
    async () => {
      const order = await db.order.findUnique({
        where: { id: data.id },
        select: { status: true },
      });

      if (!order) throw new Error("Orden no encontrada");

      if (
        data.status === OrderStatus.CANCELLED &&
        (order.status === OrderStatus.RETURNED ||
          order.status === OrderStatus.RETURNED_WITH_ISSUES)
      ) {
        throw new Error(
          "No se puede cancelar una orden que ya ha sido devuelta",
        );
      }

      return await db.order.update({
        where: { id: data.id },
        data: { status: data.status },
      });
    },
    (error) =>
      error instanceof Error ? error.message : "Error al actualizar el estado",
  )();
};
