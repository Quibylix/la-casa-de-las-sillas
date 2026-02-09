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
  LoadingOverlay,
} from "@mantine/core";
import {
  IconAlertTriangle,
  IconClockPlay,
  IconReceipt,
} from "@tabler/icons-react";
import { useUpdateFees } from "../hooks/use-update-fees.hook";
import { useHydrated } from "@/hooks/use-hydrated.hook";

type Props = {
  opened: boolean;
  onClose: () => void;
  orderId: string;
  initialLateFee: number;
  initialDamageFee: number;
  returnDate: Date;
  items: {
    quantity: number;
    priceAtMoment: number;
    product: {
      slug: string;
      type: string;
    };
  }[];
};

export function UpdateFeesModal({
  opened,
  onClose: onModalClose,
  orderId,
  initialLateFee,
  initialDamageFee,
  returnDate,
  items,
}: Props) {
  const hydrated = useHydrated();
  const {
    form,
    isPending,
    confirmationData,
    setConfirmationData,
    handleAutoCalculate,
    handleSubmit,
    onClose,
  } = useUpdateFees({
    orderId,
    initialLateFee,
    initialDamageFee,
    returnDate,
    items,
    onSuccess: onModalClose,
  });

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
        <form
          style={{ position: "relative" }}
          onSubmit={form.onSubmit((v) => handleSubmit(v))}
        >
          <LoadingOverlay visible={isPending || !hydrated} />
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
                disabled={!hydrated}
              />
              <Tooltip label="Sugerir por retraso actual">
                <ActionIcon
                  variant="light"
                  size={36}
                  color="blue"
                  onClick={handleAutoCalculate}
                  disabled={!hydrated}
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
              disabled={!hydrated}
            />

            <Divider my="xs" />

            <Group justify="flex-end">
              <Button
                variant="subtle"
                color="red"
                onClick={onClose}
                disabled={isPending || !hydrated}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                loading={isPending}
                leftSection={<IconReceipt size={18} />}
                disabled={!hydrated}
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
        <Stack pos="relative">
          <Text size="sm">{confirmationData?.message}</Text>
          <Group justify="flex-end">
            <Button
              variant="subtle"
              color="red"
              onClick={() => setConfirmationData(null)}
              disabled={isPending || !hydrated}
            >
              Cancelar
            </Button>
            <Button
              onClick={() =>
                confirmationData && handleSubmit(confirmationData.values, true)
              }
              loading={isPending}
              disabled={!hydrated}
            >
              Confirmar y Ajustar
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
