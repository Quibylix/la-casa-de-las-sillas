import { z } from "zod";
import { OrderStatus } from "@/lib/db/types";

export const OrderItemSchema = z.object({
  id: z.string(),
  quantity: z.int(),
  priceAtMoment: z.int(),
  product: z.object({
    id: z.string(),
    name: z.string(),
    slug: z.string(),
    type: z.string(),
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
  totalPrice: z.int(),
  lateFee: z.int(),
  damageFee: z.int(),
  totalPaid: z.int(),
  notes: z.string().nullable(),
  items: z.array(OrderItemSchema),
  createdAt: z.date(),
});

export type OrderDetail = z.infer<typeof OrderDetailSchema>;
