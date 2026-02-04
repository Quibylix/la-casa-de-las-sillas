import "dotenv/config";
import { PRODUCTS } from "@/features/orders/constants/base-products.constant";
import { db } from "@/lib/db";

function main() {
  return db.$transaction(async (tx) => {
    for (const product of Object.values(PRODUCTS)) {
      await tx.product.upsert({
        where: { slug: product.slug },
        update: product,
        create: product,
      });
    }
  });
}

main()
  .then(async () => {
    await db.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await db.$disconnect();
    process.exit(1);
  });

