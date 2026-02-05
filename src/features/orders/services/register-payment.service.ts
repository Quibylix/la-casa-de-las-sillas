import { db } from "@/lib/db";
import { ResultAsync } from "neverthrow";
import {
  RegisterPaymentInput,
  RegisterPaymentResponse,
} from "../schemas/register-payment.schema";

export const registerPaymentService = (data: RegisterPaymentInput) => {
  return ResultAsync.fromThrowable(
    async (): Promise<RegisterPaymentResponse> => {
      const order = await db.order.findUnique({
        where: { id: data.orderId },
        select: {
          totalPaid: true,
          totalPrice: true,
          lateFee: true,
          damageFee: true,
        },
      });

      if (!order) throw new Error("Orden no encontrada");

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
        success: true,
        newTotalPaid: updatedOrder.totalPaid,
      };
    },
    (error) =>
      error instanceof Error ? error.message : "Error al registrar el pago",
  )();
};
