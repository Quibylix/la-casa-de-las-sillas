import { z } from "zod";
import { OrderStatus } from "@/lib/db/types";

export const OrderItemSchema = z.object({
  id: z.string(),
  quantity: z.number(),
  priceAtMoment: z.number(),
  product: z.object({
    name: z.string(),
    slug: z.string(),
  }),
});

export const OrderDetailSchema = z.object({
  id: z.string(),
  customer: z.object({
    id: z.string(),
    name: z.string(),
    contact: z.string(),
  }),
  pickupDate: z.date(),
  returnDate: z.date(),
  status: z.enum(OrderStatus),
  totalPrice: z.number(),
  lateFee: z.number(),
  damageFee: z.number(),
  totalPaid: z.number(),
  notes: z.string().nullable(),
  items: z.array(OrderItemSchema),
  createdAt: z.date(),
});

export type OrderDetail = z.infer<typeof OrderDetailSchema>;
