import { db } from "@/lib/db";
import { ResultAsync } from "neverthrow";
import {
  CreateOrderParsedInput,
  CreateOrderResponse,
} from "../schemas/create-order.schema";
import { calculateTotal, CalculationItem } from "../utils/calculate-total.util";
import { OrderStatus } from "@/lib/db/types";
import dayjs from "dayjs";
import { getAvailability } from "@/features/products/utils/get-availability.util";

export const createOrderService = (data: CreateOrderParsedInput) => {
  return ResultAsync.fromThrowable(
    async (): Promise<CreateOrderResponse> => {
      const returnDate = dayjs(data.pickupDate)
        .add(data.daysRented, "day")
        .toDate();

      const availability = await getAvailability({
        items: data.items,
        pickupDate: data.pickupDate,
        returnDate: returnDate,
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

      const totalInCents = calculateTotal({
        items: calculationItems,
        daysRented: data.daysRented,
      });

      const order = await db.$transaction(async (tx) => {
        let customer = await tx.customer.findFirst({
          where: { name: data.clientName, contact: data.contact },
        });

        if (!customer) {
          customer = await tx.customer.create({
            data: {
              name: data.clientName,
              contact: data.contact || "",
            },
          });
        }

        return await tx.order.create({
          data: {
            pickupDate: data.pickupDate,
            returnDate: returnDate,
            totalPrice: totalInCents,
            customerId: customer.id,
            status: OrderStatus.RESERVED,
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

      return { data: { id: order.id } };
    },
    (error) =>
      error instanceof Error ? error.message : "Error al crear la orden",
  )();
};
