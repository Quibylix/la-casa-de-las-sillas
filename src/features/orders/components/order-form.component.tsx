"use client";

import "dayjs/locale/es";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "@mantine/form";
import { zod4Resolver } from "mantine-form-zod-resolver";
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
  IconCheck,
} from "@tabler/icons-react";
import { calculateTotal } from "@/features/orders/utils/calculate-total.util";
import dayjs from "dayjs";
import { notifications } from "@mantine/notifications";
import { searchCustomersApi } from "@/features/customers/api/search.api";
import { createOrderApi } from "../api/create-order.api";
import { updateOrderApi } from "../api/update-order.api";
import {
  CreateOrderFormSchema,
  CreateOrderFormValues,
} from "../schemas/create-order.schema";
import {
  UpdateOrderFormSchema,
  UpdateOrderFormValues,
} from "../schemas/update-order.schema";
import { useRouter } from "next/navigation";
import { listProductsApi } from "@/features/products/api/list-products.api";
import { Product } from "@/features/products/schemas/list-products.schema";

type Props =
  | {
      isEditing: true;
      initialValues: UpdateOrderFormValues;
    }
  | {
      isEditing?: false;
    };

export function OrderForm({ isEditing = false, ...props }: Props) {
  const initialValues = "initialValues" in props ? props.initialValues : null;

  const [isPending, setIsPending] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [confirmationData, setConfirmationData] = useState<{
    message: string;
    values: CreateOrderFormValues;
  } | null>(null);
  const router = useRouter();

  const DEBOUNCE_DELAY = 500;
  const [clientOptions, setClientNameOptions] = useState<
    Map<string, { name: string; contact: string }>
  >(new Map());
  const clientNamesTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    listProductsApi().then((result) => {
      if (result.isOk()) {
        setProducts(result.value);
      } else {
        setError("Error al cargar el catálogo de productos");
      }
    });
  }, []);

  const form = useForm<CreateOrderFormValues | UpdateOrderFormValues>({
    initialValues: initialValues ?? {
      clientName: "",
      contact: "",
      pickupDate: new Date(),
      daysRented: 1,
      items: [],
      notes: "",
    },
    validate: zod4Resolver(
      isEditing ? UpdateOrderFormSchema : CreateOrderFormSchema,
    ),
    onValuesChange: (values, prevValues) => {
      if (values.clientName !== prevValues.clientName) {
        if (clientNamesTimerRef.current) {
          clearTimeout(clientNamesTimerRef.current);
        }

        clientNamesTimerRef.current = setTimeout(async () => {
          const result = await searchCustomersApi({ q: values.clientName });

          if (result.isErr()) {
            setClientNameOptions(new Map());
            return;
          }

          setClientNameOptions(
            new Map(
              result.value.map((customer) => [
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

  const estimatedTotal = useMemo(() => {
    const calculationItems = form.values.items
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);

        if (!product) return null;

        return {
          type: product.type,
          quantity: item.quantity,
          priceAtMoment: product.price,
        };
      })
      .filter((i) => i !== null);

    return calculateTotal({
      items: calculationItems,
      daysRented: form.values.daysRented,
    });
  }, [form.values.items, form.values.daysRented, products]);

  const handleSubmit = async (
    values: CreateOrderFormValues | UpdateOrderFormValues,
    forceAdjust = false,
  ) => {
    setIsPending(true);
    setError(null);

    const handle = async () => {
      if (!isEditing || !initialValues?.id) {
        const result = await createOrderApi({
          ...values,
          pickupDate: values.pickupDate.toISOString(),
        });

        if (result.isErr()) {
          setError(result.error);
          return;
        }

        notifications.show({
          title: "Orden Registrada",
          message: `La orden para ${values.clientName} ha sido creada con éxito.`,
          color: "green",
          icon: <IconCheck size={18} />,
        });
        form.reset();
        router.push(`/orders/${result.value.id}`);
        return;
      }

      const result = await updateOrderApi({
        ...values,
        id: initialValues.id,
        pickupDate: values.pickupDate.toISOString(),
        forceAdjustPaid: forceAdjust,
      });

      if (result.isErr()) {
        setError(result.error);
        return;
      }

      const data = result.value;
      if (data.needsConfirmation && data.message) {
        setConfirmationData({
          message: data.message,
          values,
        });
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
    };

    await handle();
    setIsPending(false);
  };

  const setItemQuantity = (productId: string, quantity: number) => {
    const currentItems = [...form.values.items];
    const index = currentItems.findIndex((i) => i.productId === productId);

    if (quantity === 0) {
      if (index !== -1) {
        currentItems.splice(index, 1);
        form.setFieldValue("items", currentItems);
      }
      return;
    }

    if (index !== -1) {
      currentItems[index].quantity = quantity;
    } else {
      currentItems.push({ productId, quantity });
    }
    form.setFieldValue("items", currentItems);
  };

  const getItemQuantity = (productId: string) => {
    return (
      form.values.items.find((i) => i.productId === productId)?.quantity || 0
    );
  };

  const clientKeys = useMemo(() => [...clientOptions.keys()], [clientOptions]);

  const productsByType = useMemo(() => {
    return products.reduce(
      (acc, p) => {
        const type = p.type.toUpperCase();
        if (!acc[type]) acc[type] = [];
        acc[type].push(p);
        return acc;
      },
      {} as Record<string, Product[]>,
    );
  }, [products]);

  return (
    <Paper shadow="sm" p="md" radius="md" withBorder pos="relative">
      <LoadingOverlay visible={isPending || products.length === 0} />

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
          <Button type="submit" leftSection={<IconDeviceFloppy size={20} />}>
            {isEditing ? "Guardar Cambios" : "Registrar Orden"}
          </Button>
        </Group>
      </form>
    </Paper>
  );
}
