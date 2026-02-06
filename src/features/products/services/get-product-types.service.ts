import { db } from "@/lib/db";
import { ResultAsync } from "neverthrow";
import { GetProductTypesResponse } from "../schemas/get-product-types.schema";

export const getProductTypesService = () => {
  return ResultAsync.fromThrowable(
    async (): Promise<GetProductTypesResponse> => {
      const types = await db.product.findMany({
        select: { type: true },
        distinct: ["type"],
        where: { isActive: true },
        take: 5,
      });

      return { data: types.map((t) => t.type) };
    },
    (error) =>
      error instanceof Error
        ? error.message
        : "Error al obtener tipos de productos",
  )();
};
