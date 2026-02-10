import { db } from "@/lib/db";
import { ResultAsync } from "neverthrow";
import {
  UpdateOrderStatusParsedInput,
  UpdateOrderStatusResponse,
} from "../schemas/update-order-status.schema";
import { OrderStatus } from "@/lib/db/types";
import { getAvailability } from "@/features/products/utils/get-availability.util";

export const updateOrderStatusService = (
  data: UpdateOrderStatusParsedInput,
) => {
  return ResultAsync.fromThrowable(
    async (): Promise<UpdateOrderStatusResponse> => {
      const order = await db.order.findUnique({
        where: { id: data.id },
        select: {
          id: true,
          status: true,
          totalPrice: true,
          lateFee: true,
          damageFee: true,
          totalPaid: true,
          pickupDate: true,
          returnDate: true,
          items: {
            select: {
              productId: true,
              quantity: true,
            },
          },
        },
      });

      if (!order) throw new Error("Orden no encontrada");

      const activeStatuses: OrderStatus[] = [
        OrderStatus.RESERVED,
        OrderStatus.PICKED_UP,
        OrderStatus.RETURNED_WITH_ISSUES,
      ];

      const isBecomingActive = activeStatuses.includes(
        data.status as OrderStatus,
      );
      const wasActive = activeStatuses.includes(order.status as OrderStatus);

      if (isBecomingActive && !wasActive) {
        const availability = await getAvailability({
          items: order.items,
          pickupDate: order.pickupDate,
          returnDate: order.returnDate,
        });

        const unavailableItems = availability.filter((a) => !a.isAvailable);
        if (unavailableItems.length > 0) {
          const productIds = unavailableItems.map((u) => u.productId);
          const products = await db.product.findMany({
            where: { id: { in: productIds } },
          });
          const errorMsg = unavailableItems
            .map((u) => {
              const p = products.find((prod) => prod.id === u.productId);
              return `${p?.name || u.productId}: solicitado ${u.requested}, disponible ${u.available}`;
            })
            .join(", ");
          throw new Error(
            `Stock insuficiente para activar la orden: ${errorMsg}`,
          );
        }
      }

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
