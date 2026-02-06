import {
  Badge,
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
import { OrderPaymentSummary } from "./order-payment-summary.component";
import { UpdateOrderFormValues } from "../schemas/update-order.schema";
import { PRODUCTS } from "../constants/base-products.constant";
import { EditOrderAction } from "./edit-order-action.component";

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
  const getQuantity = (slug: string) =>
    order.items.find((i) => i.product.slug === slug)?.quantity || 0;

  const initialValues: UpdateOrderFormValues = {
    id: order.id,
    clientName: order.customer.name,
    contact: order.customer.contact,
    pickupDate: order.pickupDate,
    daysRented: Math.max(
      1,
      Math.round(
        (order.returnDate.getTime() - order.pickupDate.getTime()) /
          (1000 * 60 * 60 * 24),
      ),
    ),
    chairs: getQuantity(PRODUCTS.CHAIR.slug),
    tables: getQuantity(PRODUCTS.TABLE.slug),
    tablecloths: getQuantity(PRODUCTS.TABLECLOTH.slug),
    notes: order.notes || "",
    forceAdjustPaid: false,
  };

  const isReturned = order.status === OrderStatus.RETURNED;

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
          {!isReturned && <EditOrderAction initialValues={initialValues} />}
          <OrderActions
            orderId={order.id}
            currentStatus={order.status}
            totalPrice={order.totalPrice}
            lateFee={order.lateFee}
            damageFee={order.damageFee}
            totalPaid={order.totalPaid}
          />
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

            <OrderPaymentSummary
              orderId={order.id}
              totalPrice={order.totalPrice}
              lateFee={order.lateFee}
              damageFee={order.damageFee}
              totalPaid={order.totalPaid}
              returnDate={order.returnDate}
              status={order.status}
              items={order.items}
            />
          </Stack>
        </GridCol>
      </Grid>
    </Stack>
  );
}
