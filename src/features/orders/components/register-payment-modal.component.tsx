import { Modal, Button, NumberInput, Stack, Text, Group } from "@mantine/core";
import { IconCash } from "@tabler/icons-react";
import { useRegisterPayment } from "../hooks/use-register-payment.hook";

type Props = {
  opened: boolean;
  onClose: () => void;
  orderId: string;
  remainingAmountInCents: number;
};

export function RegisterPaymentModal({
  opened,
  onClose: onModalClose,
  orderId,
  remainingAmountInCents,
}: Props) {
  const { form, isPending, handleSubmit } = useRegisterPayment({
    orderId,
    remainingAmountInCents,
    onSuccess: onModalClose,
  });

  return (
    <Modal
      opened={opened}
      onClose={onModalClose}
      title={
        <Group gap="xs">
          <IconCash size={20} />
          <Text fw={700}>Registrar Pago</Text>
        </Group>
      }
      centered
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack>
          <Text size="sm">
            Ingresa el monto que el cliente está pagando en este momento.
          </Text>

          <NumberInput
            label="Monto a pagar"
            placeholder="0.00"
            prefix="$"
            decimalScale={2}
            fixedDecimalScale
            min={0.01}
            step={0.5}
            {...form.getInputProps("amount")}
            required
            autoFocus
          />

          <Group justify="space-between">
            <Text size="xs" c="dimmed">
              Saldo pendiente: ${(remainingAmountInCents / 100).toFixed(2)}
            </Text>
            <Group gap="xs">
              <Button
                variant="subtle"
                color="red"
                onClick={onModalClose}
                disabled={isPending}
              >
                Cancelar
              </Button>
              <Button type="submit" loading={isPending}>
                Registrar Pago
              </Button>
            </Group>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
