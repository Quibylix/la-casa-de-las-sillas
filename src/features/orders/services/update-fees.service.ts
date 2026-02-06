import { db } from "@/lib/db";
import { ResultAsync } from "neverthrow";
import {
  UpdateFeesParsedInput,
  UpdateFeesResponse,
} from "../schemas/update-fees.schema";
import { OrderStatus } from "@/lib/db/types";

export const updateFeesService = (data: UpdateFeesParsedInput) => {
  return ResultAsync.fromThrowable(
    async (): Promise<UpdateFeesResponse> => {
      const order = await db.order.findUnique({
        where: { id: data.orderId },
        select: { status: true },
      });

      if (!order) throw new Error("Orden no encontrada");

      if (order.status === OrderStatus.RETURNED) {
        throw new Error(
          "No se pueden modificar los recargos de una orden ya devuelta y pagada.",
        );
      }

      const updatedOrder = await db.order.update({
        where: { id: data.orderId },
        data: {
          lateFee: data.lateFee,
          damageFee: data.damageFee,
        },
      });

      return {
        data: {
          success: true,
          lateFee: updatedOrder.lateFee,
          damageFee: updatedOrder.damageFee,
        },
      };
    },
    (error) =>
      error instanceof Error ? error.message : "Error al actualizar recargos",
  )();
};
