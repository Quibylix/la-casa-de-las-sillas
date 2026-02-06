import { db } from "@/lib/db";
import { ResultAsync } from "neverthrow";
import {
  CreateProductParsedInput,
  CreateProductResponse,
} from "../schemas/create-product.schema";
import { randomUUID } from "crypto";

export const createProductService = (data: CreateProductParsedInput) => {
  return ResultAsync.fromThrowable(
    async (): Promise<CreateProductResponse> => {
      const tempSlug = `${data.name.toLowerCase().replace(/\s+/g, "-")}-${randomUUID().substring(0, 8)}`;

      const product = await db.product.create({
        data: {
          name: data.name,
          type: data.type,
          stock: data.stock,
          price: data.price,
          slug: tempSlug,
        },
      });

      return { data: { id: product.id } };
    },
    (error) =>
      error instanceof Error ? error.message : "Error al crear el producto",
  )();
};
