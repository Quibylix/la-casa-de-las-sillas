import { PRODUCTS } from "../constants/base-products.constant";
import { PRICES } from "../constants/prices.constant";

export type CalculationItem = {
  type: string;
  quantity: number;
  priceAtMoment: number;
};

export function calculateTotal({
  items,
  daysRented,
}: {
  items: CalculationItem[];
  daysRented: number;
}) {
  let total = 0;

  const getPool = (type: string) =>
    items
      .filter((i) => i.type.toUpperCase() === type.toUpperCase())
      .flatMap((i) => Array(i.quantity).fill(i.priceAtMoment))
      .sort((a, b) => b - a);

  const chairPool = getPool(PRODUCTS.CHAIR.type);
  const tablePool = getPool(PRODUCTS.TABLE.type);
  const tableclothPool = getPool(PRODUCTS.TABLECLOTH.type);

  while (
    chairPool.length >= 4 &&
    tablePool.length >= 1 &&
    tableclothPool.length >= 1
  ) {
    total += PRICES.COMBO_FULL;
    chairPool.splice(0, 4);
    tablePool.splice(0, 1);
    tableclothPool.splice(0, 1);
  }

  while (chairPool.length >= 4 && tablePool.length >= 1) {
    total += PRICES.COMBO_BASIC;
    chairPool.splice(0, 4);
    tablePool.splice(0, 1);
  }

  while (chairPool.length >= 3) {
    total += PRICES.COMBO_THREE_CHAIRS;
    chairPool.splice(0, 3);
  }

  const remainingTotal =
    chairPool.reduce((acc, price) => acc + price, 0) +
    tablePool.reduce((acc, price) => acc + price, 0) +
    tableclothPool.reduce((acc, price) => acc + price, 0);

  const baseProductTypes = Object.values(PRODUCTS).map((p) =>
    p.type.toUpperCase(),
  );
  const otherItemsTotal = items
    .filter((i) => !baseProductTypes.includes(i.type.toUpperCase()))
    .reduce((acc, i) => acc + i.priceAtMoment * i.quantity, 0);

  total += remainingTotal + otherItemsTotal;

  return total * daysRented;
}
