import { db } from "@/lib/db";
import { ResultAsync } from "neverthrow";
import {
  UpdateOrderParsedInput,
  UpdateOrderResponse,
} from "../schemas/update-order.schema";
import { calculateTotal } from "../utils/calculate-total.util";
import { OrderStatus } from "@/lib/db/types";
import dayjs from "dayjs";
import { PRODUCTS } from "../constants/base-products.constant";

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

      const newTotalPrice = calculateTotal({
        chairs: data.chairs,
        tables: data.tables,
        tablecloths: data.tablecloths,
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

      const returnDate = dayjs(data.pickupDate)
        .add(data.daysRented, "day")
        .toDate();

      const [chair, table, tablecloth] = await Promise.all([
        db.product.findUniqueOrThrow({ where: { slug: PRODUCTS.CHAIR.slug } }),
        db.product.findUniqueOrThrow({ where: { slug: PRODUCTS.TABLE.slug } }),
        db.product.findUniqueOrThrow({
          where: { slug: PRODUCTS.TABLECLOTH.slug },
        }),
      ]);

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
              create: [
                ...(data.chairs > 0
                  ? [
                      {
                        productId: chair.id,
                        quantity: data.chairs,
                        priceAtMoment: chair.price,
                      },
                    ]
                  : []),
                ...(data.tables > 0
                  ? [
                      {
                        productId: table.id,
                        quantity: data.tables,
                        priceAtMoment: table.price,
                      },
                    ]
                  : []),
                ...(data.tablecloths > 0
                  ? [
                      {
                        productId: tablecloth.id,
                        quantity: data.tablecloths,
                        priceAtMoment: tablecloth.price,
                      },
                    ]
                  : []),
              ],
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
