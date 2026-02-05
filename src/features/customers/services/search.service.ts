import { db } from "@/lib/db";
import { ResultAsync } from "neverthrow";
import { CustomerSearchResponse } from "../schemas/search.schema";

export const searchCustomersService = (query: string) => {
  return ResultAsync.fromThrowable(
    async (): Promise<CustomerSearchResponse> => {
      if (!query || query.length < 2) return [];

      const customers = await db.customer.findMany({
        where: {
          OR: [{ name: { contains: query } }, { contact: { contains: query } }],
        },
        take: 5,
        orderBy: { orders: { _count: "desc" } },
      });

      return customers.map((c) => ({
        id: c.id,
        name: c.name,
        contact: c.contact,
      }));
    },
    (error) =>
      error instanceof Error ? error.message : "Failed to search customers",
  )();
};
