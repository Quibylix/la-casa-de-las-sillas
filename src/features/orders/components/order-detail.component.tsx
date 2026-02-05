import {
  Badge,
  Card,
  Divider,
  Grid,
  GridCol,
  Group,
  Stack,
  Table,
  TableTbody,
  TableTd,
  TableTh,
  TableThead,
  TableTr,
  Text,
  Title,
  Paper,
  Button,
} from "@mantine/core";
import { OrderStatus } from "@/lib/db/types";
import { OrderDetail } from "../schemas/get-order.schema";
import {
  IconArrowLeft,
  IconCalendar,
  IconUser,
  IconReceipt,
} from "@tabler/icons-react";
import Link from "next/link";
import { OrderActions } from "./order-actions.component";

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

type Props = {
  order: OrderDetail;
};

export function OrderDetailView({ order }: Props) {
  return (
    <Stack gap="lg">
      <Group justify="space-between">
        <Link href="/orders" style={{ textDecoration: "none" }}>
          <Button
            component="div"
            variant="subtle"
            leftSection={<IconArrowLeft size={16} />}
          >
            Volver a la lista
          </Button>
        </Link>
        <Group gap="xs">
          <OrderActions orderId={order.id} currentStatus={order.status} />
          <Badge size="xl" color={STATUS_COLORS[order.status]}>
            {STATUS_LABELS[order.status]}
          </Badge>
        </Group>
      </Group>

      <Grid gutter="md">
        <GridCol span={{ base: 12, md: 8 }}>
          <Stack gap="md">
            <Paper withBorder p="md" radius="md">
              <Group mb="sm">
                <IconUser size={20} />
                <Title order={3}>Información del Cliente</Title>
              </Group>
              <Divider mb="sm" />
              <Grid>
                <GridCol span={6}>
                  <Text fw={500}>Nombre</Text>
                  <Text>{order.customer.name}</Text>
                </GridCol>
                <GridCol span={6}>
                  <Text fw={500}>Contacto</Text>
                  <Text>{order.customer.contact}</Text>
                </GridCol>
              </Grid>
            </Paper>

            <Paper withBorder p="md" radius="md">
              <Group mb="sm">
                <IconReceipt size={20} />
                <Title order={3}>Detalle de Productos</Title>
              </Group>
              <Divider mb="sm" />
              <Table striped verticalSpacing="sm">
                <TableThead>
                  <TableTr>
                    <TableTh>Producto</TableTh>
                    <TableTh ta="right">Cantidad</TableTh>
                    <TableTh ta="right">Precio Unit.</TableTh>
                    <TableTh ta="right">Subtotal</TableTh>
                  </TableTr>
                </TableThead>
                <TableTbody>
                  {order.items.map((item) => (
                    <TableTr key={item.id}>
                      <TableTd>{item.product.name}</TableTd>
                      <TableTd ta="right">{item.quantity}</TableTd>
                      <TableTd ta="right">
                        ${(item.priceAtMoment / 100).toFixed(2)}
                      </TableTd>
                      <TableTd ta="right">
                        $
                        {((item.priceAtMoment * item.quantity) / 100).toFixed(
                          2,
                        )}
                      </TableTd>
                    </TableTr>
                  ))}
                </TableTbody>
              </Table>
            </Paper>

            {order.notes && (
              <Paper withBorder p="md" radius="md">
                <Title order={4} mb="xs">
                  Notas
                </Title>
                <Text>{order.notes}</Text>
              </Paper>
            )}
          </Stack>
        </GridCol>

        <GridCol span={{ base: 12, md: 4 }}>
          <Stack gap="md">
            <Paper withBorder p="md" radius="md">
              <Group mb="sm">
                <IconCalendar size={20} />
                <Title order={3}>Fechas</Title>
              </Group>
              <Divider mb="sm" />
              <Stack gap="xs">
                <div>
                  <Text fw={500} size="sm">
                    Fecha de Retiro
                  </Text>
                  <Text>{new Date(order.pickupDate).toLocaleDateString()}</Text>
                </div>
                <div>
                  <Text fw={500} size="sm">
                    Fecha de Devolución
                  </Text>
                  <Text>{new Date(order.returnDate).toLocaleDateString()}</Text>
                </div>
                <div>
                  <Text fw={500} size="sm">
                    Creado el
                  </Text>
                  <Text size="sm">
                    {new Date(order.createdAt).toLocaleString()}
                  </Text>
                </div>
              </Stack>
            </Paper>

            <Card withBorder radius="md" p="md" bg="blue.0">
              <Title order={3} mb="sm">
                Resumen de Pago
              </Title>
              <Divider mb="sm" />
              <Stack gap="xs">
                <Group justify="space-between">
                  <Text>Total Productos</Text>
                  <Text fw={500}>${(order.totalPrice / 100).toFixed(2)}</Text>
                </Group>
                {(order.lateFee > 0 || order.damageFee > 0) && (
                  <>
                    <Group justify="space-between">
                      <Text>Recargo por Retraso</Text>
                      <Text c="red">${(order.lateFee / 100).toFixed(2)}</Text>
                    </Group>
                    <Group justify="space-between">
                      <Text>Recargo por Daños</Text>
                      <Text c="red">${(order.damageFee / 100).toFixed(2)}</Text>
                    </Group>
                  </>
                )}
                <Divider />
                <Group justify="space-between">
                  <Text fw={700} size="lg">
                    Total Final
                  </Text>
                  <Text fw={700} size="lg" c="blue">
                    $
                    {(
                      (order.totalPrice + order.lateFee + order.damageFee) /
                      100
                    ).toFixed(2)}
                  </Text>
                </Group>
                <Group justify="space-between">
                  <Text size="sm">Pagado</Text>
                  <Text size="sm" c="green">
                    ${(order.totalPaid / 100).toFixed(2)}
                  </Text>
                </Group>
                <Group justify="space-between">
                  <Text fw={500}>Pendiente</Text>
                  <Text fw={500} c="red">
                    $
                    {(
                      (order.totalPrice +
                        order.lateFee +
                        order.damageFee -
                        order.totalPaid) /
                      100
                    ).toFixed(2)}
                  </Text>
                </Group>
              </Stack>
            </Card>
          </Stack>
        </GridCol>
      </Grid>
    </Stack>
  );
}
