"use client";

import {
  Card,
  Divider,
  Group,
  Stack,
  Text,
  Title,
  Button,
  ActionIcon,
  Tooltip,
} from "@mantine/core";
import { IconCash, IconAlertTriangle } from "@tabler/icons-react";
import { useDisclosure } from "@mantine/hooks";
import { RegisterPaymentModal } from "./register-payment-modal.component";
import { UpdateFeesModal } from "./update-fees-modal.component";
import { OrderStatus } from "@/lib/db/types";

type Props = {
  orderId: string;
  totalPrice: number;
  lateFee: number;
  damageFee: number;
  totalPaid: number;
  returnDate: Date;
  status: OrderStatus;
  items: {
    quantity: number;
    priceAtMoment: number;
    product: {
      slug: string;
      type: string;
    };
  }[];
};

export function OrderPaymentSummary({
  orderId,
  totalPrice,
  lateFee,
  damageFee,
  totalPaid,
  returnDate,
  status,
  items,
}: Props) {
  const [paymentModalOpened, paymentModalHandlers] = useDisclosure(false);
  const [feesModalOpened, feesModalHandlers] = useDisclosure(false);

  const finalTotal = totalPrice + lateFee + damageFee;
  const pendingAmount = finalTotal - totalPaid;
  const isReturned = status === OrderStatus.RETURNED;

  return (
    <>
      <Card withBorder radius="md" p="md" bg="blue.0">
        <Group justify="space-between" mb="sm">
          <Title order={3}>Resumen de Pago</Title>
          {!isReturned && (
            <Tooltip label="Gestionar recargos (retraso/daños)">
              <ActionIcon
                variant="light"
                color="orange"
                onClick={feesModalHandlers.open}
              >
                <IconAlertTriangle size={18} />
              </ActionIcon>
            </Tooltip>
          )}
        </Group>
        <Divider mb="sm" />
        <Stack gap="xs">
          <Group justify="space-between">
            <Text>Total Productos</Text>
            <Text fw={500}>${(totalPrice / 100).toFixed(2)}</Text>
          </Group>
          {(lateFee > 0 || damageFee > 0) && (
            <>
              {lateFee > 0 && (
                <Group justify="space-between">
                  <Text>Recargo por Retraso</Text>
                  <Text c="red">${(lateFee / 100).toFixed(2)}</Text>
                </Group>
              )}
              {damageFee > 0 && (
                <Group justify="space-between">
                  <Text>Recargo por Daños</Text>
                  <Text c="red">${(damageFee / 100).toFixed(2)}</Text>
                </Group>
              )}
            </>
          )}
          <Divider />
          <Group justify="space-between">
            <Text fw={700} size="lg">
              Total Final
            </Text>
            <Text fw={700} size="lg" c="blue">
              ${(finalTotal / 100).toFixed(2)}
            </Text>
          </Group>
          <Group justify="space-between">
            <Text size="sm">Pagado</Text>
            <Text size="sm" c="green">
              ${(totalPaid / 100).toFixed(2)}
            </Text>
          </Group>
          <Group justify="space-between" mb="md">
            <Text fw={500}>Pendiente</Text>
            <Text fw={500} c={pendingAmount > 0 ? "red" : "green"}>
              ${(pendingAmount / 100).toFixed(2)}
            </Text>
          </Group>

          {!isReturned && (
            <Button
              fullWidth
              leftSection={<IconCash size={18} />}
              color="green"
              onClick={paymentModalHandlers.open}
            >
              Registrar Pago
            </Button>
          )}
        </Stack>
      </Card>

      <RegisterPaymentModal
        opened={paymentModalOpened}
        onClose={paymentModalHandlers.close}
        orderId={orderId}
        remainingAmountInCents={pendingAmount}
      />

      <UpdateFeesModal
        opened={feesModalOpened}
        onClose={feesModalHandlers.close}
        orderId={orderId}
        initialLateFee={lateFee}
        initialDamageFee={damageFee}
        returnDate={returnDate}
        items={items}
      />
    </>
  );
}
