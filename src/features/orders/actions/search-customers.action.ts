"use server";

import { db } from "@/lib/db";
import { ResultAsync } from "neverthrow";

export async function searchCustomersAction(query: string) {
  if (typeof query !== "string" || !query || query.length < 2)
    return { data: [] };

  const customersResult = await ResultAsync.fromThrowable(() =>
    db.customer.findMany({
      where: {
        OR: [{ name: { contains: query } }, { contact: { contains: query } }],
      },
      take: 5,
      orderBy: { orders: { _count: "desc" } },
    }),
  )();

  if (customersResult.isErr()) {
    return { error: "Error searching customers" };
  }

  return {
    data: customersResult.value.map((c) => ({
      id: c.id,
      name: c.name,
      contact: c.contact,
    })),
  };
}
