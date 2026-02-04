import { PRICES } from "../constants/prices.constant";

export function calculateTotal({
  chairs,
  tables,
  tablecloths,
  daysRented,
}: {
  chairs: number;
  tables: number;
  tablecloths: number;
  daysRented: number;
}) {
  let total = 0;
  let rChairs = chairs;
  let rTables = tables;
  let rTablecloths = tablecloths;

  while (rChairs >= 4 && rTables >= 1 && rTablecloths >= 1) {
    total += PRICES.COMBO_FULL;
    rChairs -= 4;
    rTables--;
    rTablecloths--;
  }

  while (rChairs >= 4 && rTables >= 1) {
    total += PRICES.COMBO_BASIC;
    rChairs -= 4;
    rTables--;
  }

  total += rChairs * PRICES.CHAIR;
  total += rTables * PRICES.TABLE;
  total += rTablecloths * PRICES.TABLECLOTH;

  return total * daysRented;
}
