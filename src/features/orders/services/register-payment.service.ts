import { db } from "@/lib/db";
import { ResultAsync } from "neverthrow";
import {
  RegisterPaymentParsedInput,
  RegisterPaymentResponse,
} from "../schemas/register-payment.schema";
import { OrderStatus } from "@/lib/db/types";

export const registerPaymentService = (data: RegisterPaymentParsedInput) => {
  return ResultAsync.fromThrowable(
    async (): Promise<RegisterPaymentResponse> => {
      const order = await db.order.findUnique({
        where: { id: data.orderId },
        select: {
          totalPaid: true,
          totalPrice: true,
          lateFee: true,
          damageFee: true,
          status: true,
        },
      });

      if (!order) throw new Error("Orden no encontrada");

      if (order.status === OrderStatus.RETURNED) {
        throw new Error(
          "No se pueden registrar pagos en una orden ya devuelta.",
        );
      }

      const finalTotal = order.totalPrice + order.lateFee + order.damageFee;

      if (order.totalPaid + data.amount > finalTotal) {
        throw new Error("El pago excede el total de la orden");
      }

      const updatedOrder = await db.order.update({
        where: { id: data.orderId },
        data: {
          totalPaid: {
            increment: data.amount,
          },
        },
      });

      return {
        data: {
          success: true,
          newTotalPaid: updatedOrder.totalPaid,
        },
      };
    },
    (error) =>
      error instanceof Error ? error.message : "Error al registrar el pago",
  )();
};
