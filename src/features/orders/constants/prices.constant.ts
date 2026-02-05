import { PRODUCTS } from "./base-products.constant";

export const PRICES = {
  CHAIR: PRODUCTS.CHAIR.price,
  TABLE: PRODUCTS.TABLE.price,
  TABLECLOTH: PRODUCTS.TABLECLOTH.price,
  COMBO_FULL: 160,
  COMBO_BASIC: 120,
  COMBO_THREE_CHAIRS: 50,
} as const;
