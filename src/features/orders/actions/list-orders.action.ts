"use server";

import { db } from "@/lib/db";

export async function getOrdersAction() {
  return await db.order.findMany({
    include: {
      customer: true,
      items: {
        include: {
          product: true,
        },
      },
    },
    orderBy: {
      pickupDate: "asc",
    },
  });
}
