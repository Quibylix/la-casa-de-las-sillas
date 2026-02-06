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
import { zod4Resolver } from "mantine-form-zod-resolver";
import { useState } from "react";
import { notifications } from "@mantine/notifications";
import { useRouter } from "next/navigation";
import {
  IconCheck,
  IconAlertTriangle,
  IconClockPlay,
  IconReceipt,
} from "@tabler/icons-react";
import dayjs from "dayjs";
import { calculateTotal } from "../utils/calculate-total.util";
import { PRODUCTS } from "../constants/base-products.constant";
import {
  UpdateFeesFormSchema,
  UpdateFeesFormValues,
} from "../schemas/update-fees.schema";
import { updateFeesApi } from "../api/update-fees.api";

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
  const [confirmationData, setConfirmationData] = useState<{
    message: string;
    values: UpdateFeesFormValues;
  } | null>(null);
  const router = useRouter();

  const form = useForm<UpdateFeesFormValues>({
    initialValues: {
      lateFee: initialLateFee / 100,
      damageFee: initialDamageFee / 100,
    },
    validate: zod4Resolver(UpdateFeesFormSchema),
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

  const handleSubmit = async (
    values: UpdateFeesFormValues,
    forceAdjust = false,
  ) => {
    setIsPending(true);

    const result = await updateFeesApi({
      orderId,
      lateFee: Math.round(values.lateFee * 100),
      damageFee: Math.round(values.damageFee * 100),
      forceAdjustPaid: forceAdjust,
    });

    if (result.isErr()) {
      notifications.show({
        title: "Error",
        message: result.error,
        color: "red",
      });
      setIsPending(false);
      return;
    }

    const data = result.value;
    if (data.needsConfirmation && data.message) {
      setConfirmationData({ message: data.message, values });
      setIsPending(false);
      return;
    }

    notifications.show({
      title: "Recargos Actualizados",
      message: "Los recargos han sido aplicados correctamente.",
      color: "green",
      icon: <IconCheck size={18} />,
    });

    onClose();
    setConfirmationData(null);
    router.refresh();
    setIsPending(false);
  };

  return (
    <>
      <Modal
        opened={opened}
        onClose={onClose}
        title={
          <Group gap="xs">
            <IconAlertTriangle
              size={20}
              color="var(--mantine-color-orange-6)"
            />
            <Text fw={700}>Gestionar Recargos</Text>
          </Group>
        }
        centered
      >
        <form onSubmit={form.onSubmit((v) => handleSubmit(v))}>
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
              <Button
                variant="subtle"
                color="red"
                onClick={onClose}
                disabled={isPending}
              >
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
      <Modal
        opened={confirmationData !== null}
        onClose={() => setConfirmationData(null)}
        title="Confirmar Ajuste de Pago"
        centered
      >
        <Stack>
          <Text size="sm">{confirmationData?.message}</Text>
          <Group justify="flex-end">
            <Button
              variant="subtle"
              color="red"
              onClick={() => setConfirmationData(null)}
            >
              Cancelar
            </Button>
            <Button
              color="orange"
              onClick={() =>
                confirmationData && handleSubmit(confirmationData.values, true)
              }
              loading={isPending}
            >
              Confirmar y Ajustar
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
