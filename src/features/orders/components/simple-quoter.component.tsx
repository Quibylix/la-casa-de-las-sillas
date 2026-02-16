"use client";

import { useState, useMemo } from "react";
import {
  Paper,
  Title,
  Text,
  NumberInput,
  SimpleGrid,
  Stack,
  Group,
  Divider,
  Badge,
  Alert,
} from "@mantine/core";
import {
  IconCalculator,
  IconCalendarStats,
  IconInfoCircle,
} from "@tabler/icons-react";
import { Product } from "@/features/products/schemas/list-products.schema";
import { calculateTotal } from "@/features/orders/utils/calculate-total.util";

type Props = {
  products: Product[];
};

export function SimpleQuoter({ products }: Props) {
  const [days, setDays] = useState<number>(1);
  const [items, setItems] = useState<Record<string, number>>({});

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

  const total = useMemo(() => {
    const calculationItems = Object.entries(items)
      .filter(([_, qty]) => qty > 0)
      .map(([id, qty]) => {
        const product = products.find((p) => p.id === id);
        return {
          type: product?.type || "",
          quantity: qty,
          priceAtMoment: product?.price || 0,
        };
      });

    return calculateTotal({
      items: calculationItems,
      daysRented: days || 1,
    });
  }, [items, days, products]);

  const updateQty = (id: string, val: number | string) => {
    const qty = Number(val) || 0;
    setItems((prev) => ({ ...prev, [id]: qty }));
  };

  return (
    <Paper
      withBorder
      p="xl"
      radius="md"
      shadow="md"
      maw={800}
      mx="auto"
      w="100%"
    >
      <Stack gap="lg">
        <Group gap="xs">
          <IconCalculator size={28} color="var(--mantine-color-blue-filled)" />
          <Title order={3}>Cotizador Rápido</Title>
        </Group>

        <Text size="sm" c="dimmed">
          Selecciona los productos y la duración para obtener un estimado
          instantáneo.
        </Text>

        <Divider />

        <Group grow>
          <NumberInput
            label="Días de Renta"
            description="Duración total del evento"
            min={1}
            max={30}
            value={days}
            onChange={(val) => setDays(Number(val) || 1)}
            leftSection={<IconCalendarStats size={16} />}
          />
        </Group>

        <Stack gap="md">
          {Object.entries(productsByType).map(([type, typeProducts]) => (
            <div key={type}>
              <Badge variant="light" mb="xs">
                {type}
              </Badge>
              <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
                {typeProducts.map((p) => (
                  <NumberInput
                    key={p.id}
                    label={p.name}
                    placeholder="0"
                    min={0}
                    max={p.stock}
                    value={items[p.id] || 0}
                    onChange={(val) => updateQty(p.id, val)}
                    size="xs"
                  />
                ))}
              </SimpleGrid>
            </div>
          ))}
        </Stack>

        <Paper bg="blue.0" p="md" radius="md">
          <Group justify="space-between">
            <Text fw={700}>Total Estimado:</Text>
            <Text size="xl" fw={900} c="blue.7">
              ${(total / 100).toFixed(2)}
            </Text>
          </Group>
          <Text size="xs" c="dimmed" mt="xs">
            * Los precios incluyen descuentos automáticos por volumen/combos.
          </Text>
        </Paper>

        <Alert color="blue" icon={<IconInfoCircle size={16} />} radius="md">
          <Text size="xs">
            <strong>Nota importante:</strong> Esta es una cotización estimada.
            La disponibilidad de los productos no está garantizada hasta que se
            realice una reservación formal y sea confirmada por nuestro equipo.
          </Text>
        </Alert>
      </Stack>
    </Paper>
  );
}
