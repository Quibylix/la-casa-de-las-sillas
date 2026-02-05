import {
  Table,
  TableTr,
  TableTd,
  TableThead,
  TableTbody,
  TableTh,
  Badge,
  Text,
  ActionIcon,
  Tooltip,
  TableScrollContainer,
} from "@mantine/core";
import { OrderStatus } from "@/lib/db/types";
import { OrderListItem } from "../schemas/list-orders.schema";
import { IconEye } from "@tabler/icons-react";
import Link from "next/link";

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

const STATUS_COLORS: Record<OrderStatus, string> = {
  [OrderStatus.RESERVED]: "blue",
  [OrderStatus.PICKED_UP]: "yellow",
  [OrderStatus.RETURNED]: "green",
  [OrderStatus.CANCELLED]: "red",
  [OrderStatus.RETURNED_WITH_ISSUES]: "orange",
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
        <Badge color={STATUS_COLORS[order.status] || "gray"}>
          {STATUS_LABELS[order.status] || order.status}
        </Badge>
      </TableTd>
      <TableTd>
        <Text fw={700}>${(order.totalPrice / 100).toFixed(2)}</Text>
      </TableTd>
      <TableTd>
        <Tooltip label="Ver detalle">
          <Link href={`/orders/${order.id}`}>
            <ActionIcon variant="light" color="blue" component="div">
              <IconEye size={16} />
            </ActionIcon>
          </Link>
        </Tooltip>
      </TableTd>
    </TableTr>
  ));

  return (
    <TableScrollContainer minWidth={700}>
      <Table striped highlightOnHover verticalSpacing="sm">
        <TableThead>
          <TableTr>
            <TableTh>Cliente</TableTh>
            <TableTh>Fechas</TableTh>
            <TableTh>Estado</TableTh>
            <TableTh>Total</TableTh>
            <TableTh>Acciones</TableTh>
          </TableTr>
        </TableThead>
        <TableTbody>{rows}</TableTbody>
      </Table>
    </TableScrollContainer>
  );
}
