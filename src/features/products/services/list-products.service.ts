import { db } from "@/lib/db";
import { ResultAsync } from "neverthrow";
import { ListProductsResponse } from "../schemas/list-products.schema";

export const listProductsService = () => {
  return ResultAsync.fromThrowable(
    async (): Promise<ListProductsResponse> => {
      const products = await db.product.findMany({
        where: { isActive: true },
        orderBy: [{ type: "asc" }, { name: "asc" }],
      });

      return {
        data: products.map((p) => ({
          id: p.id,
          name: p.name,
          type: p.type,
          stock: p.stock,
          price: p.price,
          slug: p.slug,
        })),
      };
    },
    (error) =>
      error instanceof Error ? error.message : "Error al obtener productos",
  )();
};
