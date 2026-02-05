import {
  Table,
  TableTr,
  TableTd,
  TableThead,
  TableTbody,
  TableTh,
  Badge,
  Text,
} from "@mantine/core";
import { OrderStatus } from "@/lib/db/types";
import { OrderListItem } from "../schemas/list-orders.schema";

type Props = {
  orders: OrderListItem[];
};

const STATUS_LABELS: Record<OrderStatus, string> = {
  [OrderStatus.RESERVED]: "Reservado",
  [OrderStatus.PICKED_UP]: "Retirado",
  [OrderStatus.RETURNED]: "Devuelto",
  [OrderStatus.CANCELLED]: "Cancelado",
  [OrderStatus.RETURNED_WITH_ISSUES]: "Devuelto con Problemas",
};

export function ListOrders({ orders }: Props) {
  const rows = orders.map((order) => (
    <TableTr key={order.id}>
      <TableTd>
        <Text fw={500}>{order.customer.name}</Text>
        <Text size="xs" c="dimmed">
          {order.customer.contact}
        </Text>
      </TableTd>
      <TableTd>
        {new Date(order.pickupDate).toLocaleDateString()} -{" "}
        {new Date(order.returnDate).toLocaleDateString()}
      </TableTd>
      <TableTd>
        <Badge
          color={
            order.status === OrderStatus.RESERVED
              ? "blue"
              : order.status === OrderStatus.PICKED_UP
                ? "yellow"
                : order.status === OrderStatus.RETURNED
                  ? "green"
                  : "gray"
          }
        >
          {STATUS_LABELS[order.status] || order.status}
        </Badge>
      </TableTd>
      <TableTd>
        <Text fw={700}>${(order.totalPrice / 100).toFixed(2)}</Text>
      </TableTd>
    </TableTr>
  ));

  return (
    <Table striped highlightOnHover verticalSpacing="sm">
      <TableThead>
        <TableTr>
          <TableTh>Cliente</TableTh>
          <TableTh>Fechas</TableTh>
          <TableTh>Estado</TableTh>
          <TableTh>Total</TableTh>
        </TableTr>
      </TableThead>
      <TableTbody>{rows}</TableTbody>
    </Table>
  );
}
