import { db } from "@/lib/db";
import { OrderStatus } from "@/lib/db/types";

export type ProductAvailability = {
  productId: string;
  requested: number;
  available: number;
  isAvailable: boolean;
};

type Params = {
  items: { productId: string; quantity: number }[];
  pickupDate: Date;
  returnDate: Date;
  excludeOrderId?: string;
};

export async function getAvailability({
  items,
  pickupDate,
  returnDate,
  excludeOrderId,
}: Params): Promise<ProductAvailability[]> {
  const productIds = items.map((i) => i.productId);
  const products = await db.product.findMany({
    where: { id: { in: productIds } },
    select: { id: true, stock: true },
  });

  const activeStatuses = [
    OrderStatus.RESERVED,
    OrderStatus.PICKED_UP,
    OrderStatus.RETURNED_WITH_ISSUES,
  ];

  const overlappingOrders = await db.order.findMany({
    where: {
      id: excludeOrderId ? { not: excludeOrderId } : undefined,
      status: { in: activeStatuses },
      AND: [
        { pickupDate: { lte: returnDate } },
        { returnDate: { gte: pickupDate } },
      ],
    },
    select: {
      items: {
        where: { productId: { in: productIds } },
        select: {
          productId: true,
          quantity: true,
        },
      },
    },
  });

  const consumedStock: Record<string, number> = {};
  overlappingOrders.forEach((order) => {
    order.items.forEach((item) => {
      consumedStock[item.productId] =
        (consumedStock[item.productId] || 0) + item.quantity;
    });
  });

  return items.map((requestedItem) => {
    const product = products.find((p) => p.id === requestedItem.productId);
    const totalStock = product?.stock || 0;
    const consumed = consumedStock[requestedItem.productId] || 0;
    const available = totalStock - consumed;

    return {
      productId: requestedItem.productId,
      requested: requestedItem.quantity,
      available,
      isAvailable: available >= requestedItem.quantity,
    };
  });
}
