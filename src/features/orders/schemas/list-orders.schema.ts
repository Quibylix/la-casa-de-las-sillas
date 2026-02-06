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
  status: z.enum(OrderStatus),
  totalPrice: z.number(),
});

export type OrderListItem = z.infer<typeof OrderListItemSchema>;

export const ListOrdersResponseSchema = z
  .object({
    data: z.array(OrderListItemSchema),
  })
  .or(
    z.object({
      error: z.string(),
    }),
  );

export type ListOrdersResponse = z.infer<typeof ListOrdersResponseSchema>;
