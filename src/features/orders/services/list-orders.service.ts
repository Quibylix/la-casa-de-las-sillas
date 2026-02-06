import { db } from "@/lib/db";
import { ResultAsync } from "neverthrow";
import { ListOrdersResponse } from "../schemas/list-orders.schema";
import { OrderStatus } from "@/lib/db/types";

export const listOrdersService = () => {
  return ResultAsync.fromThrowable(
    async (): Promise<ListOrdersResponse> => {
      const orders = await db.order.findMany({
        include: {
          customer: true,
        },
        orderBy: {
          pickupDate: "asc",
        },
      });

      return {
        data: orders.map((order) => ({
          id: order.id,
          customer: {
            name: order.customer.name,
            contact: order.customer.contact,
          },
          pickupDate: order.pickupDate,
          returnDate: order.returnDate,
          status: order.status as OrderStatus,
          totalPrice: order.totalPrice,
        })),
      };
    },
    (error) =>
      error instanceof Error ? error.message : "Error al obtener las órdenes",
  )();
};
