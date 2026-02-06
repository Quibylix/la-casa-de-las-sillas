import { z } from "zod";
import { OrderStatus } from "@/lib/db/types";

export const UpdateOrderStatusInputSchema = z.object({
  id: z.string(),
  status: z.enum(OrderStatus),
});

export type UpdateOrderStatusInput = z.input<
  typeof UpdateOrderStatusInputSchema
>;
export type UpdateOrderStatusParsedInput = z.infer<
  typeof UpdateOrderStatusInputSchema
>;

export const UpdateOrderStatusResponseSchema = z
  .object({
    data: z.object({
      success: z.boolean(),
    }),
  })
  .or(
    z.object({
      error: z.string(),
    }),
  );

export type UpdateOrderStatusResponse = z.infer<
  typeof UpdateOrderStatusResponseSchema
>;
export type UpdateOrderStatusSuccessData = Extract<
  UpdateOrderStatusResponse,
  { data: unknown }
>["data"];
