import { z } from "zod";
import { OrderListItemSchema } from "./list-orders.schema";

export const DashboardStatsSchema = z.object({
  toDeliverToday: z.number(),
  toReceiveToday: z.number(),
  pendingBalance: z.number(),
  recentOrders: z.array(OrderListItemSchema),
  deliveriesToday: z.array(OrderListItemSchema),
  returnsToday: z.array(OrderListItemSchema),
});

export type DashboardStats = z.infer<typeof DashboardStatsSchema>;
