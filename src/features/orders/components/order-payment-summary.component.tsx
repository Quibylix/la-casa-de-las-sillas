"use client";

import {
  Card,
  Divider,
  Group,
  Stack,
  Text,
  Title,
  Button,
} from "@mantine/core";
import { IconCash } from "@tabler/icons-react";
import { useDisclosure } from "@mantine/hooks";
import { RegisterPaymentModal } from "./register-payment-modal.component";

type Props = {
  orderId: string;
  totalPrice: number;
  lateFee: number;
  damageFee: number;
  totalPaid: number;
};

export function OrderPaymentSummary({
  orderId,
  totalPrice,
  lateFee,
  damageFee,
  totalPaid,
}: Props) {
  const [opened, { open, close }] = useDisclosure(false);
  const finalTotal = totalPrice + lateFee + damageFee;
  const pendingAmount = finalTotal - totalPaid;

  return (
    <>
      <Card withBorder radius="md" p="md" bg="blue.0">
        <Title order={3} mb="sm">
          Resumen de Pago
        </Title>
        <Divider mb="sm" />
        <Stack gap="xs">
          <Group justify="space-between">
            <Text>Total Productos</Text>
            <Text fw={500}>${(totalPrice / 100).toFixed(2)}</Text>
          </Group>
          {(lateFee > 0 || damageFee > 0) && (
            <>
              <Group justify="space-between">
                <Text>Recargo por Retraso</Text>
                <Text c="red">${(lateFee / 100).toFixed(2)}</Text>
              </Group>
              <Group justify="space-between">
                <Text>Recargo por Daños</Text>
                <Text c="red">${(damageFee / 100).toFixed(2)}</Text>
              </Group>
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

          <Button
            fullWidth
            leftSection={<IconCash size={18} />}
            color="green"
            onClick={open}
          >
            Registrar Pago
          </Button>
        </Stack>
      </Card>

      <RegisterPaymentModal
        opened={opened}
        onClose={close}
        orderId={orderId}
        remainingAmountInCents={pendingAmount}
      />
    </>
  );
}
