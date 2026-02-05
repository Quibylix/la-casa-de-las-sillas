import { Modal, Button, NumberInput, Stack, Text, Group } from "@mantine/core";
import { useForm } from "@mantine/form";
import { useState } from "react";
import { notifications } from "@mantine/notifications";
import { useRouter } from "next/navigation";
import { IconCheck, IconCash } from "@tabler/icons-react";
import { ResultAsync, ok, err } from "neverthrow";
import { ApiResponse } from "@/lib/api";
import {
  RegisterPaymentResponse,
  RegisterPaymentResponseSchema,
} from "../schemas/register-payment.schema";

type Props = {
  opened: boolean;
  onClose: () => void;
  orderId: string;
  remainingAmountInCents: number;
};

export function RegisterPaymentModal({
  opened,
  onClose,
  orderId,
  remainingAmountInCents,
}: Props) {
  const [isPending, setIsPending] = useState(false);
  const router = useRouter();

  const form = useForm({
    initialValues: {
      amount: remainingAmountInCents > 0 ? remainingAmountInCents / 100 : 0,
    },
    validate: {
      amount: (value) => {
        if (value <= 0) return "El monto debe ser mayor a 0";
        if (Math.round(value * 100) > remainingAmountInCents)
          return `El pago no puede exceder el saldo pendiente ($${(remainingAmountInCents / 100).toFixed(2)})`;
        return null;
      },
    },
  });

  const handleSubmit = async (values: typeof form.values) => {
    setIsPending(true);

    const amountInCents = Math.round(values.amount * 100);

    const result = await ResultAsync.fromThrowable(
      async () => {
        const res = await fetch("/api/orders/register-payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId, amount: amountInCents }),
        });
        return (await res.json()) as ApiResponse<RegisterPaymentResponse>;
      },
      (error) => (error instanceof Error ? error.message : "Error de red"),
    )()
      .andThen((res) => (res.error ? err(res.error) : ok(res.data)))
      .andThen((data) => {
        const validation = RegisterPaymentResponseSchema.safeParse(data);
        return validation.success
          ? ok(validation.data)
          : err("Respuesta del servidor inválida");
      });

    result.match(
      () => {
        notifications.show({
          title: "Pago Registrado",
          message: "El pago ha sido registrado correctamente.",
          color: "green",
          icon: <IconCheck size={18} />,
        });
        form.reset();
        onClose();
        router.refresh();
      },
      (error) => {
        notifications.show({
          title: "Error",
          message: error,
          color: "red",
        });
      },
    );

    setIsPending(false);
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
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
              <Button variant="subtle" onClick={onClose} disabled={isPending}>
                Cancelar
              </Button>
              <Button type="submit" color="green" loading={isPending}>
                Registrar Pago
              </Button>
            </Group>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
