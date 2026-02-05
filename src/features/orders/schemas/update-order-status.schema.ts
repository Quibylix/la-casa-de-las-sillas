import { z } from "zod";
import { OrderStatus } from "@/lib/db/types";

export const UpdateOrderStatusSchema = z.object({
  id: z.string(),
  status: z.enum(OrderStatus),
});

export type UpdateOrderStatusInput = z.infer<typeof UpdateOrderStatusSchema>;

export const UpdateOrderStatusResponseSchema = z.object({
  success: z.boolean(),
});

export type UpdateOrderStatusResponse = z.infer<
  typeof UpdateOrderStatusResponseSchema
>;
