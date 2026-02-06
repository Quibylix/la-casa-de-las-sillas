import { z } from "zod";

export const ProductSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.string(),
  stock: z.int().nonnegative(),
  price: z.int().nonnegative(),
  slug: z.string(),
});

export type Product = z.infer<typeof ProductSchema>;

export const ListProductsResponseSchema = z
  .object({
    data: z.array(ProductSchema),
  })
  .or(
    z.object({
      error: z.string(),
    }),
  );

export type ListProductsResponse = z.infer<typeof ListProductsResponseSchema>;
export type ListProductsSuccessData = Extract<
  ListProductsResponse,
  { data: unknown }
>["data"];
