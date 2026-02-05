import {
  Modal,
  Button,
  NumberInput,
  Stack,
  Text,
  Group,
  ActionIcon,
  Tooltip,
  Divider,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { useState } from "react";
import { notifications } from "@mantine/notifications";
import { useRouter } from "next/navigation";
import {
  IconCheck,
  IconAlertTriangle,
  IconClockPlay,
  IconReceipt,
} from "@tabler/icons-react";
import { ResultAsync, ok, err } from "neverthrow";
import { ApiResponse } from "@/lib/api";
import {
  UpdateFeesResponse,
  UpdateFeesResponseSchema,
} from "../schemas/update-fees.schema";
import dayjs from "dayjs";
import { calculateTotal } from "../utils/calculate-total.util";
import { PRODUCTS } from "../constants/base-products.constant";

type Props = {
  opened: boolean;
  onClose: () => void;
  orderId: string;
  initialLateFee: number;
  initialDamageFee: number;
  returnDate: Date;
  items: {
    quantity: number;
    product: {
      slug: string;
    };
  }[];
};

export function UpdateFeesModal({
  opened,
  onClose,
  orderId,
  initialLateFee,
  initialDamageFee,
  returnDate,
  items,
}: Props) {
  const [isPending, setIsPending] = useState(false);
  const router = useRouter();

  const form = useForm({
    initialValues: {
      lateFee: initialLateFee / 100,
      damageFee: initialDamageFee / 100,
    },
    validate: {
      lateFee: (value) => (value < 0 ? "No puede ser negativo" : null),
      damageFee: (value) => (value < 0 ? "No puede ser negativo" : null),
    },
  });

  const handleAutoCalculate = () => {
    const today = dayjs().startOf("day");
    const expectedReturn = dayjs(returnDate).startOf("day");

    const delayDays = today.diff(expectedReturn, "day");

    if (delayDays <= 0) {
      form.setFieldValue("lateFee", 0);
      return;
    }

    let chairs = 0;
    let tables = 0;
    let tablecloths = 0;

    items.forEach((item) => {
      if (item.product.slug === PRODUCTS.CHAIR.slug) chairs += item.quantity;
      if (item.product.slug === PRODUCTS.TABLE.slug) tables += item.quantity;
      if (item.product.slug === PRODUCTS.TABLECLOTH.slug)
        tablecloths += item.quantity;
    });

    const calculatedLateFee = calculateTotal({
      chairs,
      tables,
      tablecloths,
      daysRented: delayDays,
    });

    form.setFieldValue("lateFee", calculatedLateFee / 100);
  };

  const handleSubmit = async (values: typeof form.values) => {
    setIsPending(true);

    const lateFeeCents = Math.round(values.lateFee * 100);
    const damageFeeCents = Math.round(values.damageFee * 100);

    const result = await ResultAsync.fromThrowable(
      async () => {
        const res = await fetch("/api/orders/update-fees", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId,
            lateFee: lateFeeCents,
            damageFee: damageFeeCents,
          }),
        });
        return (await res.json()) as ApiResponse<UpdateFeesResponse>;
      },
      (error) => (error instanceof Error ? error.message : "Error de red"),
    )()
      .andThen((res) => (res.error ? err(res.error) : ok(res.data)))
      .andThen((data) => {
        const validation = UpdateFeesResponseSchema.safeParse(data);
        return validation.success
          ? ok(validation.data)
          : err("Respuesta del servidor inválida");
      });

    result.match(
      () => {
        notifications.show({
          title: "Recargos Actualizados",
          message: "Los recargos han sido aplicados correctamente.",
          color: "green",
          icon: <IconCheck size={18} />,
        });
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
          <IconAlertTriangle size={20} color="var(--mantine-color-orange-6)" />
          <Text fw={700}>Gestionar Recargos</Text>
        </Group>
      }
      centered
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack>
          <Group align="flex-end" gap="xs">
            <NumberInput
              label="Recargo por Retraso"
              prefix="$"
              decimalScale={2}
              fixedDecimalScale
              min={0}
              {...form.getInputProps("lateFee")}
              style={{ flex: 1 }}
            />
            <Tooltip label="Sugerir por retraso actual">
              <ActionIcon
                variant="light"
                size={36}
                color="blue"
                onClick={handleAutoCalculate}
              >
                <IconClockPlay size={20} />
              </ActionIcon>
            </Tooltip>
          </Group>

          <NumberInput
            label="Recargo por Daños / Otros"
            prefix="$"
            decimalScale={2}
            fixedDecimalScale
            min={0}
            {...form.getInputProps("damageFee")}
          />

          <Divider my="xs" />

          <Group justify="flex-end">
            <Button variant="subtle" onClick={onClose} disabled={isPending}>
              Cancelar
            </Button>
            <Button
              type="submit"
              color="orange"
              loading={isPending}
              leftSection={<IconReceipt size={18} />}
            >
              Aplicar Recargos
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  );
}
