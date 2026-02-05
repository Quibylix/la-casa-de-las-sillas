"use server";

import { ResultAsync } from "neverthrow";
import { db } from "@/lib/db";
import {
  createOrderSchema,
  CreateOrderInput,
} from "@/features/orders/schemas/create-order.schema";
import { calculateTotal } from "@/features/orders/utils/calculate-total.util";
import { PRICES } from "@/features/orders/constants/prices.constant";
import dayjs from "dayjs";
import { PRODUCTS } from "../constants/base-products.constant";
import { TransactionClient } from "@/generated/prisma/internal/prismaNamespace";
import { OrderStatus } from "@/lib/db/types";

export async function createOrderAction(values: CreateOrderInput) {
  const result = createOrderSchema.safeParse(values);
  if (!result.success) {
    console.log("Validation errors:", result.error.message);
    return {
      error: "Datos inválidos",
    };
  }

  const data = result.data;

  const totalInCents = calculateTotal(data);

  const returnDate = dayjs(data.pickupDate)
    .add(data.daysRented, "day")
    .toDate();

  const getOrderResult = ResultAsync.fromThrowable(() =>
    db.$transaction(orderTransactionCallback),
  );
  const orderResult = await getOrderResult();

  if (orderResult.isErr()) {
    console.error("Error creating order:", orderResult.error);
    return { error: "Error interno al guardar la orden." };
  }

  return {
    data: { id: orderResult.value.id },
  };

  async function orderTransactionCallback(tx: TransactionClient) {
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
        items: {
          create: [
            ...(data.chairs > 0
              ? [
                  {
                    product: { connect: { slug: PRODUCTS.CHAIR.slug } },
                    quantity: data.chairs,
                    priceAtMoment: PRICES.CHAIR,
                  },
                ]
              : []),
            ...(data.tables > 0
              ? [
                  {
                    product: { connect: { slug: PRODUCTS.TABLE.slug } },
                    quantity: data.tables,
                    priceAtMoment: PRICES.TABLE,
                  },
                ]
              : []),
            ...(data.tablecloths > 0
              ? [
                  {
                    product: {
                      connect: { slug: PRODUCTS.TABLECLOTH.slug },
                    },
                    quantity: data.tablecloths,
                    priceAtMoment: PRICES.TABLECLOTH,
                  },
                ]
              : []),
          ],
        },
      },
    });
  }
}
