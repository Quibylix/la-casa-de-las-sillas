import { db } from "@/lib/db";
import { ResultAsync } from "neverthrow";
import { OrderDetail } from "../schemas/get-order.schema";
import { OrderStatus } from "@/lib/db/types";

export const getOrderService = (id: string) => {
  return ResultAsync.fromThrowable(
    async (): Promise<OrderDetail | null> => {
      const order = await db.order.findUnique({
        where: { id },
        include: {
          customer: true,
          items: {
            include: {
              product: true,
            },
          },
        },
      });

      if (!order) return null;

      return {
        id: order.id,
        customer: {
          id: order.customer.id,
          name: order.customer.name,
          contact: order.customer.contact,
        },
        pickupDate: order.pickupDate,
        returnDate: order.returnDate,
        status: order.status as OrderStatus,
        totalPrice: order.totalPrice,
        lateFee: order.lateFee,
        damageFee: order.damageFee,
        totalPaid: order.totalPaid,
        notes: order.notes,
        items: order.items.map((item) => ({
          id: item.id,
          quantity: item.quantity,
          priceAtMoment: item.priceAtMoment,
          product: {
            id: item.product.id,
            name: item.product.name,
            slug: item.product.slug,
            type: item.product.type,
          },
        })),
        createdAt: order.createdAt,
      };
    },
    (error) =>
      error instanceof Error ? error.message : "Error al obtener la orden",
  )();
};
