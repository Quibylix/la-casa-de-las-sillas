import { db } from "@/lib/db";
import { ResultAsync } from "neverthrow";
import {
  DeleteProductParsedInput,
  DeleteProductResponse,
} from "../schemas/delete-product.schema";

export const deleteProductService = (data: DeleteProductParsedInput) => {
  return ResultAsync.fromThrowable(
    async (): Promise<DeleteProductResponse> => {
      const product = await db.product.findUnique({
        where: { id: data.id },
      });

      if (!product) throw new Error("Producto no encontrado");

      await db.product.update({
        where: { id: data.id },
        data: { isActive: false },
      });

      return { data: { success: true } };
    },
    (error) =>
      error instanceof Error ? error.message : "Error al eliminar el producto",
  )();
};
