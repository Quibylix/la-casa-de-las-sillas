"use client";

import "dayjs/locale/es";
import { useMemo, useRef, useState } from "react";
import { useForm } from "@mantine/form";
import {
  Button,
  Text,
  TextInput,
  NumberInput,
  Group,
  Paper,
  Title,
  SimpleGrid,
  LoadingOverlay,
  Alert,
  Divider,
  Autocomplete,
  Textarea,
  Modal,
  Stack,
} from "@mantine/core";
import { PRICES } from "@/features/orders/constants/prices.constant";
import { DatePickerInput } from "@mantine/dates";
import {
  IconAlertTriangle,
  IconCalculator,
  IconDeviceFloppy,
  IconCalendarEvent,
  IconCheck,
} from "@tabler/icons-react";
import { calculateTotal } from "@/features/orders/utils/calculate-total.util";
import dayjs from "dayjs";
import { ResultAsync, ok, err } from "neverthrow";
import { ApiResponse } from "@/lib/api";
import { notifications } from "@mantine/notifications";
import {
  CustomerSearchResponse,
  CustomerSearchResponseSchema,
} from "@/features/customers/schemas/search.schema";
import { CreateOrderResponse } from "../schemas/create-order.schema";
import { UpdateOrderResponse } from "../schemas/update-order.schema";
import { useRouter } from "next/navigation";

export type OrderFormValues = {
  id: string;
  clientName: string;
  contact: string;
  pickupDate: Date;
  daysRented: number;
  chairs: number;
  tables: number;
  tablecloths: number;
  notes: string;
};

type Props =
  | {
      isEditing: true;
      initialValues: OrderFormValues;
    }
  | {
      isEditing?: false;
    };

export function OrderForm({ isEditing = false, ...props }: Props) {
  const initialValues = "initialValues" in props ? props.initialValues : null;

  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmationData, setConfirmationData] = useState<{
    message: string;
    values: OrderFormValues;
  } | null>(null);
  const router = useRouter();

  const DEBOUNCE_DELAY = 500;
  const [clientOptions, setClientNameOptions] = useState<
    Map<string, { name: string; contact: string }>
  >(new Map());
  const clientNamesTimerRef = useRef<NodeJS.Timeout | null>(null);

  const form = useForm<OrderFormValues>({
    initialValues: initialValues ?? {
      id: "",
      clientName: "",
      contact: "",
      pickupDate: new Date(),
      daysRented: 1,
      chairs: 0,
      tables: 0,
      tablecloths: 0,
      notes: "",
    },
    validate: {
      clientName: (val) => (val.length < 2 ? "Nombre requerido" : null),
      pickupDate: (val) => (!val ? "Fecha requerida" : null),
      daysRented: (val) => (val < 1 ? "Mínimo 1 día" : null),
    },
    onValuesChange: (values, prevValues) => {
      if (values.clientName !== prevValues.clientName) {
        if (clientNamesTimerRef.current) {
          clearTimeout(clientNamesTimerRef.current);
        }

        clientNamesTimerRef.current = setTimeout(async () => {
          const result = await ResultAsync.fromThrowable(async () => {
            const res = await fetch(
              `/api/customers/search?q=${encodeURIComponent(values.clientName)}`,
            );
            return (await res.json()) as ApiResponse<CustomerSearchResponse>;
          })();

          if (result.isErr() || result.value.error || !result.value.data) {
            setClientNameOptions(new Map());
            return;
          }

          const validation = CustomerSearchResponseSchema.safeParse(
            result.value.data,
          );
          if (!validation.success) {
            console.error("Schema validation failed:", validation.error);
            setClientNameOptions(new Map());
            return;
          }

          setClientNameOptions(
            new Map(
              validation.data.map((customer) => [
                customer.id,
                {
                  name: customer.name,
                  contact: customer.contact,
                },
              ]),
            ),
          );
        }, DEBOUNCE_DELAY);
      }
    },
  });

  const estimatedTotal = calculateTotal(form.values);

  const handleSubmit = async (values: OrderFormValues, forceAdjust = false) => {
    setIsPending(true);
    setError(null);

    const result = await ResultAsync.fromThrowable(
      async () => {
        const endpoint = isEditing
          ? "/api/orders/update-order"
          : "/api/orders/create-order";

        const method = isEditing ? "PUT" : "POST";

        const res = await fetch(endpoint, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...values, forceAdjustPaid: forceAdjust }),
        });

        return (await res.json()) as ApiResponse<
          CreateOrderResponse | UpdateOrderResponse
        >;
      },
      (e) => (e instanceof Error ? e.message : "Error de red"),
    )().andThen((res) => (res.error ? err(res.error) : ok(res.data)));

    result.match(
      (data) => {
        if (isEditing) {
          const updateData = data as UpdateOrderResponse;
          if (updateData.needsConfirmation && updateData.message) {
            setConfirmationData({ message: updateData.message, values });
            setIsPending(false);
            return;
          }

          notifications.show({
            title: "Orden Actualizada",
            message: "Los cambios han sido guardados correctamente.",
            color: "green",
            icon: <IconCheck size={18} />,
          });
          router.refresh();
          setConfirmationData(null);
        } else {
          const createData = data as CreateOrderResponse;
          notifications.show({
            title: "Orden Registrada",
            message: `La orden para ${values.clientName} ha sido creada con éxito.`,
            color: "green",
            icon: <IconCheck size={18} />,
          });
          form.reset();
          router.push(`/orders/${createData.id}`);
        }
      },
      (err) => {
        setError(err);
      },
    );

    setIsPending(false);
  };

  const clientKeys = useMemo(() => [...clientOptions.keys()], [clientOptions]);

  return (
    <Paper shadow="sm" p="md" radius="md" withBorder pos="relative">
      <LoadingOverlay visible={isPending} />

      <Modal
        opened={confirmationData !== null}
        onClose={() => setConfirmationData(null)}
        title="Confirmar Ajuste de Pago"
        centered
      >
        <Stack>
          <Text size="sm">{confirmationData?.message}</Text>
          <Group justify="flex-end">
            <Button variant="subtle" onClick={() => setConfirmationData(null)}>
              Cancelar
            </Button>
            <Button
              color="orange"
              onClick={() =>
                confirmationData && handleSubmit(confirmationData.values, true)
              }
            >
              Confirmar y Ajustar
            </Button>
          </Group>
        </Stack>
      </Modal>

      <Group justify="space-between" mb="lg">
        <Title order={3}>{isEditing ? "Editar Orden" : "Nueva Reserva"}</Title>
      </Group>

      {error && (
        <Alert
          icon={<IconAlertTriangle size={16} />}
          title="Error"
          color="red"
          mb="md"
        >
          {error}
        </Alert>
      )}

      <form onSubmit={form.onSubmit((v) => handleSubmit(v))}>
        <SimpleGrid cols={{ base: 1, sm: 2 }} mb="md">
          <Autocomplete
            label="Cliente"
            placeholder="Nombre completo"
            required
            value={form.values.clientName}
            onChange={(value) => {
              form.setFieldValue("clientName", value);
            }}
            data={clientKeys}
            renderOption={({ option }) => {
              const customer = clientOptions.get(option.value);
              return `${customer?.name} - ${customer?.contact}`;
            }}
            comboboxProps={{
              onOptionSubmit: (option) => {
                const customer = clientOptions.get(option);
                if (customer) {
                  form.setFieldValue("clientName", customer.name);
                  form.setFieldValue("contact", customer.contact);
                }
              },
            }}
            filter={({ options, search }) => {
              return options.length === 1 &&
                "value" in options[0] &&
                clientOptions.get(options[0].value)?.name === search
                ? []
                : options;
            }}
          />
          <TextInput
            label="Contacto"
            placeholder="Teléfono / WhatsApp"
            {...form.getInputProps("contact")}
          />
        </SimpleGrid>

        <Divider my="sm" label="Fechas y Duración" labelPosition="center" />

        <SimpleGrid cols={{ base: 1, sm: 3 }} mb="md">
          <DatePickerInput
            label="Fecha Retiro"
            leftSection={<IconCalendarEvent size={18} />}
            locale="es"
            clearable={false}
            {...form.getInputProps("pickupDate")}
            valueFormat="DD [de] MMMM [de] YYYY"
          />

          <NumberInput
            label="Días de Renta"
            min={1}
            max={30}
            allowNegative={false}
            {...form.getInputProps("daysRented")}
          />

          <DatePickerInput
            label="Fecha de Devolución"
            leftSection={<IconCalendarEvent size={18} />}
            locale="es"
            valueFormat="DD [de] MMMM [de] YYYY"
            value={dayjs(form.values.pickupDate, { locale: "es" })
              .add(form.values.daysRented, "day")
              .toDate()}
            readOnly
            disabled
            style={{ pointerEvents: "none" }}
            styles={{
              input: {
                color: "var(--mantine-color-text)",
                opacity: 0.8,
              },
            }}
          />
        </SimpleGrid>

        <Divider my="sm" label="Inventario" labelPosition="center" />

        <SimpleGrid cols={{ base: 1, sm: 3 }} mb="xl">
          <NumberInput
            label="Sillas"
            description={`$${(PRICES.CHAIR / 100).toFixed(2)} c/u`}
            min={0}
            allowNegative={false}
            {...form.getInputProps("chairs")}
          />
          <NumberInput
            label="Mesas"
            description={`$${(PRICES.TABLE / 100).toFixed(2)} c/u`}
            min={0}
            allowNegative={false}
            {...form.getInputProps("tables")}
          />
          <NumberInput
            label="Manteles"
            description={`$${(PRICES.TABLECLOTH / 100).toFixed(2)} c/u`}
            min={0}
            allowNegative={false}
            {...form.getInputProps("tablecloths")}
          />
        </SimpleGrid>

        <Textarea
          label="Notas"
          placeholder="Información adicional sobre la orden"
          mb="xl"
          rows={3}
          {...form.getInputProps("notes")}
        />

        <Paper bg="gray.1" p="sm" radius="md" mb="lg">
          <Group justify="space-between">
            <Group gap="xs">
              <IconCalculator size={24} opacity={0.7} />
              <div>
                <Text fw={500} lh={1}>
                  Total a Cobrar:
                </Text>
                <Text size="xs" c="dimmed">
                  {isEditing
                    ? "Nuevo costo por productos"
                    : "Incluye descuentos por combo"}
                </Text>
              </div>
            </Group>
            <Text size="lg" fw={900} c="blue">
              ${(estimatedTotal / 100).toFixed(2)}
            </Text>
          </Group>
        </Paper>

        <Group justify="flex-end">
          <Button type="submit" leftSection={<IconDeviceFloppy size={20} />}>
            {isEditing ? "Guardar Cambios" : "Registrar Orden"}
          </Button>
        </Group>
      </form>
    </Paper>
  );
}
