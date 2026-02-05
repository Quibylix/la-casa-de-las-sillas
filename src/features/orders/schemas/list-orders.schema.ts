import { z } from "zod";
import { OrderStatus } from "@/lib/db/types";

export const OrderListItemSchema = z.object({
  id: z.string(),
  customer: z.object({
    name: z.string(),
    contact: z.string(),
  }),
  pickupDate: z.date(),
  returnDate: z.date(),
  status: z.enum(Object.values(OrderStatus)),
  totalPrice: z.number(),
});

export const ListOrdersResponseSchema = z.array(OrderListItemSchema);

export type OrderListItem = z.infer<typeof OrderListItemSchema>;
