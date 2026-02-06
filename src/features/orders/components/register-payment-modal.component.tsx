import { Modal, Button, NumberInput, Stack, Text, Group } from "@mantine/core";
import { zod4Resolver } from "mantine-form-zod-resolver";
import { useForm } from "@mantine/form";
import { useState } from "react";
import { notifications } from "@mantine/notifications";
import { useRouter } from "next/navigation";
import { IconCheck, IconCash } from "@tabler/icons-react";
import {
  RegisterPaymentFormSchema,
  RegisterPaymentFormValues,
} from "../schemas/register-payment.schema";
import { registerPaymentApi } from "../api/register-payment.api";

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

  const form = useForm<RegisterPaymentFormValues>({
    initialValues: {
      amount: remainingAmountInCents > 0 ? remainingAmountInCents / 100 : 0,
    },
    validate: zod4Resolver(RegisterPaymentFormSchema),
  });

  const handleSubmit = async (values: RegisterPaymentFormValues) => {
    setIsPending(true);

    const amountInCents = Math.round(values.amount * 100);

    if (amountInCents > remainingAmountInCents) {
      form.setFieldError(
        "amount",
        `El pago no puede exceder el saldo pendiente ($${(remainingAmountInCents / 100).toFixed(2)})`,
      );
      setIsPending(false);
      return;
    }

    const result = await registerPaymentApi({ orderId, amount: amountInCents });

    if (result.isErr()) {
      notifications.show({
        title: "Error",
        message: result.error,
        color: "red",
      });
      setIsPending(false);
      return;
    }

    notifications.show({
      title: "Pago Registrado",
      message: "El pago ha sido registrado correctamente.",
      color: "green",
      icon: <IconCheck size={18} />,
    });

    form.reset();
    onClose();
    router.refresh();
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
            onKeyDown={(e) => console.log(e.key)}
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
                onClick={onClose}
                disabled={isPending}
              >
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
