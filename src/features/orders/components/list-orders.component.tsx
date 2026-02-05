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
          {order.status}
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
          <TableTh>Customer</TableTh>
          <TableTh>Dates</TableTh>
          <TableTh>Status</TableTh>
          <TableTh>Total</TableTh>
        </TableTr>
      </TableThead>
      <TableTbody>{rows}</TableTbody>
    </Table>
  );
}
