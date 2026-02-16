"use client";

import "dayjs/locale/es";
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
import { DatePickerInput } from "@mantine/dates";
import {
  IconAlertTriangle,
  IconCalculator,
  IconDeviceFloppy,
  IconCalendarEvent,
} from "@tabler/icons-react";
import dayjs from "dayjs";
import { useOrderForm } from "../hooks/use-order-form.hook";
import { UpdateOrderFormValues } from "../schemas/update-order.schema";
import { useHydrated } from "@/hooks/use-hydrated.hook";
import { Product } from "@/features/products/schemas/list-products.schema";

type Props = (
  | {
      isEditing: true;
      initialValues: UpdateOrderFormValues;
    }
  | {
      isEditing?: false;
    }
) & {
  products: Product[];
};

export function OrderForm(props: Props) {
  const isEditing = props.isEditing ?? false;
  const hydrated = useHydrated();

  const {
    form,
    isPending,
    error,
    confirmationData,
    setConfirmationData,
    clientOptions,
    clientKeys,
    estimatedTotal,
    productsByType,
    handleSubmit,
    setItemQuantity,
    getItemQuantity,
  } = useOrderForm(props);

  return (
    <Paper shadow="sm" p="md" radius="md" withBorder pos="relative">
      <LoadingOverlay visible={isPending || !hydrated} />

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
              disabled={!hydrated}
            >
              Cancelar
            </Button>
            <Button
              onClick={() =>
                confirmationData && handleSubmit(confirmationData.values, true)
              }
              disabled={!hydrated}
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
            {...form.getInputProps("clientName")}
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
            disabled={!hydrated}
          />
          <TextInput
            label="Contacto"
            placeholder="Teléfono / WhatsApp"
            {...form.getInputProps("contact")}
            disabled={!hydrated}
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
            disabled={!hydrated}
          />

          <NumberInput
            label="Días de Renta"
            min={1}
            max={30}
            allowNegative={false}
            {...form.getInputProps("daysRented")}
            disabled={!hydrated}
          />

          <DatePickerInput
            label="Fecha de Devolución"
            leftSection={<IconCalendarEvent size={18} />}
            locale="es"
            valueFormat="DD [de] MMMM [de] YYYY"
            value={dayjs(form.values.pickupDate, { locale: "es" })
              .add(Number(form.values.daysRented) || 0, "day")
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

        <Stack gap="md" mb="xl">
          {Object.entries(productsByType).map(([type, items]) => (
            <div key={type}>
              <Text fw={700} size="sm" tt="uppercase" mb="xs">
                {type === "CHAIR"
                  ? "Sillas"
                  : type === "TABLE"
                    ? "Mesas"
                    : type === "TABLECLOTH"
                      ? "Mantelería"
                      : type}
              </Text>
              <SimpleGrid cols={{ base: 1, sm: 3 }}>
                {items.map((product) => (
                  <NumberInput
                    key={product.id}
                    label={product.name}
                    description={`$${(product.price / 100).toFixed(2)} c/u`}
                    min={0}
                    max={product.stock}
                    allowNegative={false}
                    value={getItemQuantity(product.id)}
                    onChange={(val) => setItemQuantity(product.id, Number(val))}
                    disabled={!hydrated}
                  />
                ))}
              </SimpleGrid>
            </div>
          ))}
          {form.errors.items && (
            <Text c="red" size="xs">
              {form.errors.items}
            </Text>
          )}
        </Stack>

        <Textarea
          label="Notas"
          placeholder="Información adicional sobre la orden"
          mb="xl"
          rows={3}
          {...form.getInputProps("notes")}
          disabled={!hydrated}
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
                  Incluye descuentos por combo automáticos
                </Text>
              </div>
            </Group>
            <Text size="lg" fw={900} c="blue">
              ${(estimatedTotal / 100).toFixed(2)}
            </Text>
          </Group>
        </Paper>

        <Group justify="flex-end">
          <Button
            type="submit"
            leftSection={<IconDeviceFloppy size={20} />}
            disabled={!hydrated}
          >
            {isEditing ? "Guardar Cambios" : "Registrar Orden"}
          </Button>
        </Group>
      </form>
    </Paper>
  );
}
