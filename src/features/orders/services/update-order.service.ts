import { db } from "@/lib/db";
import { ResultAsync } from "neverthrow";
import {
  UpdateOrderParsedInput,
  UpdateOrderResponse,
} from "../schemas/update-order.schema";
import { calculateTotal, CalculationItem } from "../utils/calculate-total.util";
import { OrderStatus } from "@/lib/db/types";
import dayjs from "dayjs";
import { getAvailability } from "@/features/products/utils/get-availability.util";

export const updateOrderService = (data: UpdateOrderParsedInput) => {
  return ResultAsync.fromThrowable(
    async (): Promise<UpdateOrderResponse> => {
      const order = await db.order.findUnique({
        where: { id: data.id },
        include: { customer: true },
      });

      if (!order) throw new Error("Orden no encontrada");

      if (order.status === OrderStatus.RETURNED) {
        throw new Error("No se pueden modificar órdenes ya devueltas.");
      }

      const returnDate = dayjs(data.pickupDate)
        .add(data.daysRented, "day")
        .toDate();

      const activeStatuses: OrderStatus[] = [
        OrderStatus.RESERVED,
        OrderStatus.PICKED_UP,
        OrderStatus.RETURNED_WITH_ISSUES,
      ];

      if (activeStatuses.includes(order.status as OrderStatus)) {
        const availability = await getAvailability({
          items: data.items,
          pickupDate: data.pickupDate,
          returnDate: returnDate,
          excludeOrderId: order.id,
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
          throw new Error(`Stock insuficiente: ${errorMsg}`);
        }
      }

      const productIds = data.items.map((i) => i.productId);
      const products = await db.product.findMany({
        where: { id: { in: productIds } },
      });

      const calculationItems: CalculationItem[] = data.items.map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product)
          throw new Error(`Producto ${item.productId} no encontrado`);
        return {
          type: product.type,
          quantity: item.quantity,
          priceAtMoment: product.price,
        };
      });

      const newTotalPrice = calculateTotal({
        items: calculationItems,
        daysRented: data.daysRented,
      });

      const newFinalTotal = newTotalPrice + order.lateFee + order.damageFee;

      if (newFinalTotal < order.totalPaid && !data.forceAdjustPaid) {
        return {
          data: {
            success: false,
            needsConfirmation: true,
            message: `El nuevo total ($${(newFinalTotal / 100).toFixed(2)}) es menor a lo ya pagado ($${(order.totalPaid / 100).toFixed(2)}). ¿Desea ajustar lo pagado al nuevo total?`,
          },
        };
      }

      const finalTotalPaid =
        data.forceAdjustPaid && newFinalTotal < order.totalPaid
          ? newFinalTotal
          : order.totalPaid;

      await db.$transaction(async (tx) => {
        await tx.customer.update({
          where: { id: order.customerId },
          data: {
            name: data.clientName,
            contact: data.contact,
          },
        });

        await tx.orderItem.deleteMany({ where: { orderId: order.id } });

        await tx.order.update({
          where: { id: order.id },
          data: {
            pickupDate: data.pickupDate,
            returnDate: returnDate,
            totalPrice: newTotalPrice,
            totalPaid: finalTotalPaid,
            notes: data.notes,
            items: {
              create: data.items.map((item) => {
                const product = products.find((p) => p.id === item.productId);
                return {
                  productId: item.productId,
                  quantity: item.quantity,
                  priceAtMoment: product?.price || 0,
                };
              }),
            },
          },
        });
      });

      return { data: { success: true } };
    },
    (error) =>
      error instanceof Error ? error.message : "Error al actualizar la orden",
  )();
};
