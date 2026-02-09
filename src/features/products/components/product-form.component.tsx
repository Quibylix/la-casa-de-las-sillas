"use client";

import {
  Button,
  TextInput,
  NumberInput,
  Stack,
  Group,
  LoadingOverlay,
  Autocomplete,
} from "@mantine/core";
import { IconDeviceFloppy } from "@tabler/icons-react";
import { UpdateProductFormValues } from "../schemas/update-product.schema";
import { useProductForm } from "../hooks/use-product-form.hook";
import { useHydrated } from "@/hooks/use-hydrated.hook";

type Props =
  | {
      onSuccess?: () => void;
      initialValues?: undefined;
      isEditing?: false;
    }
  | {
      onSuccess?: () => void;
      initialValues: UpdateProductFormValues;
      isEditing: true;
    };

export function ProductForm({
  onSuccess,
  initialValues,
  isEditing = false,
}: Props) {
  const hydrated = useHydrated();
  const { form, isPending, existingTypes, handleSubmit } = useProductForm({
    onSuccess,
    initialValues,
    isEditing,
  });

  return (
    <div style={{ position: "relative" }}>
      <LoadingOverlay visible={isPending || !hydrated} />
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack>
          <TextInput
            label="Nombre del Producto"
            placeholder="Ej: Silla con brazos"
            required
            {...form.getInputProps("name")}
            disabled={!hydrated}
          />

          <Autocomplete
            label="Tipo de Producto"
            placeholder="Ej: CHAIR, MESA, MANTEL"
            required
            data={existingTypes}
            {...form.getInputProps("type")}
            disabled={!hydrated}
          />

          <Group grow>
            <NumberInput
              label="Stock Inicial"
              min={0}
              {...form.getInputProps("stock")}
              disabled={!hydrated}
            />
            <NumberInput
              label="Precio Base"
              placeholder="0.00"
              prefix="$"
              decimalScale={2}
              fixedDecimalScale
              min={0}
              {...form.getInputProps("price")}
              disabled={!hydrated}
            />
          </Group>

          <Group justify="flex-end" mt="md">
            <Button
              variant="subtle"
              color="red"
              onClick={onSuccess}
              disabled={isPending || !hydrated}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              leftSection={<IconDeviceFloppy size={18} />}
              loading={isPending}
              disabled={!hydrated}
            >
              {isEditing ? "Guardar Cambios" : "Guardar Producto"}
            </Button>
          </Group>
        </Stack>
      </form>
    </div>
  );
}
