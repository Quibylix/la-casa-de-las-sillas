import { db } from "@/lib/db";
import { ResultAsync } from "neverthrow";
import { DashboardStats } from "../schemas/dashboard.schema";
import { OrderStatus } from "@/lib/db/types";
import dayjs from "dayjs";
import { OrderListItem } from "../schemas/list-orders.schema";

export const getDashboardStatsService = () => {
  return ResultAsync.fromThrowable(
    async (): Promise<DashboardStats> => {
      const today = dayjs().startOf("day");
      const tomorrow = today.add(1, "day");

      const [toDeliverCount, toReceiveCount, activeOrders] = await Promise.all([
        db.order.count({
          where: {
            pickupDate: { gte: today.toDate(), lt: tomorrow.toDate() },
            status: OrderStatus.RESERVED,
          },
        }),
        db.order.count({
          where: {
            returnDate: { gte: today.toDate(), lt: tomorrow.toDate() },
            status: OrderStatus.PICKED_UP,
          },
        }),
        db.order.findMany({
          where: {
            status: {
              in: [
                OrderStatus.RESERVED,
                OrderStatus.PICKED_UP,
                OrderStatus.RETURNED_WITH_ISSUES,
              ],
            },
          },
          select: {
            totalPrice: true,
            lateFee: true,
            damageFee: true,
            totalPaid: true,
          },
        }),
      ]);

      const pendingBalance = activeOrders.reduce(
        (acc, o) =>
          acc + (o.totalPrice + o.lateFee + o.damageFee - o.totalPaid),
        0,
      );

      const mapOrder = (order: {
        id: string;
        pickupDate: Date;
        returnDate: Date;
        status: string;
        totalPrice: number;
        customer: { name: string; contact: string };
      }): OrderListItem => ({
        id: order.id,
        customer: {
          name: order.customer.name,
          contact: order.customer.contact,
        },
        pickupDate: order.pickupDate,
        returnDate: order.returnDate,
        status: order.status as OrderStatus,
        totalPrice: order.totalPrice,
      });

      const [deliveries, returns, recent] = await Promise.all([
        db.order.findMany({
          where: {
            pickupDate: { gte: today.toDate(), lt: tomorrow.toDate() },
            status: OrderStatus.RESERVED,
          },
          include: { customer: true },
          take: 5,
        }),
        db.order.findMany({
          where: {
            returnDate: { gte: today.toDate(), lt: tomorrow.toDate() },
            status: OrderStatus.PICKED_UP,
          },
          include: { customer: true },
          take: 5,
        }),
        db.order.findMany({
          orderBy: { createdAt: "desc" },
          include: { customer: true },
          take: 5,
        }),
      ]);

      return {
        toDeliverToday: toDeliverCount,
        toReceiveToday: toReceiveCount,
        pendingBalance,
        deliveriesToday: deliveries.map(mapOrder),
        returnsToday: returns.map(mapOrder),
        recentOrders: recent.map(mapOrder),
      };
    },
    (error) =>
      error instanceof Error
        ? error.message
        : "Error al obtener estadísticas del dashboard",
  )();
};
