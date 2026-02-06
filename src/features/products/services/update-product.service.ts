import { db } from "@/lib/db";
import { ResultAsync } from "neverthrow";
import {
  UpdateProductParsedInput,
  UpdateProductResponse,
} from "../schemas/update-product.schema";

export const updateProductService = (data: UpdateProductParsedInput) => {
  return ResultAsync.fromThrowable(
    async (): Promise<UpdateProductResponse> => {
      const product = await db.product.update({
        where: { id: data.id },
        data: {
          name: data.name,
          type: data.type,
          stock: data.stock,
          price: data.price,
        },
      });

      return { data: { id: product.id } };
    },
    (error) =>
      error instanceof Error
        ? error.message
        : "Error al actualizar el producto",
  )();
};
