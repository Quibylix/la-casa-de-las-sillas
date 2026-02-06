import { db } from "@/lib/db";
import { ResultAsync } from "neverthrow";
import {
  CreateOrderParsedInput,
  CreateOrderResponse,
} from "../schemas/create-order.schema";
import { calculateTotal } from "../utils/calculate-total.util";
import { PRICES } from "../constants/prices.constant";
import { PRODUCTS } from "../constants/base-products.constant";
import { OrderStatus } from "@/lib/db/types";
import dayjs from "dayjs";

export const createOrderService = (data: CreateOrderParsedInput) => {
  return ResultAsync.fromThrowable(
    async (): Promise<CreateOrderResponse> => {
      const totalInCents = calculateTotal(data);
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
              create: [
                ...(data.chairs > 0
                  ? [
                      {
                        productId: chair.id,
                        quantity: data.chairs,
                        priceAtMoment: PRICES.CHAIR,
                      },
                    ]
                  : []),
                ...(data.tables > 0
                  ? [
                      {
                        productId: table.id,
                        quantity: data.tables,
                        priceAtMoment: PRICES.TABLE,
                      },
                    ]
                  : []),
                ...(data.tablecloths > 0
                  ? [
                      {
                        productId: tablecloth.id,
                        quantity: data.tablecloths,
                        priceAtMoment: PRICES.TABLECLOTH,
                      },
                    ]
                  : []),
              ],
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
