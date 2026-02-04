import { ProductType } from "@/generated/prisma/enums";

export const PRODUCTS = {
  CHAIR: {
    slug: "chair",
    name: "Silla",
    type: ProductType.CHAIR,
    stock: 200,
    price: 17,
  },
  TABLE: {
    slug: "table",
    name: "Mesa",
    type: ProductType.TABLE,
    stock: 20,
    price: 50,
  },
  TABLECLOTH: {
    slug: "tablecloth",
    name: "Mantel",
    type: ProductType.TABLECLOTH,
    stock: 30,
    price: 50,
  },
} as const;
