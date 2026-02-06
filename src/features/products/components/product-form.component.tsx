"use client";

import { useForm } from "@mantine/form";
import { zod4Resolver } from "mantine-form-zod-resolver";
import {
  Button,
  TextInput,
  NumberInput,
  Stack,
  Group,
  LoadingOverlay,
} from "@mantine/core";
import { useState } from "react";
import { notifications } from "@mantine/notifications";
import { useRouter } from "next/navigation";
import { IconDeviceFloppy, IconCheck } from "@tabler/icons-react";
import {
  CreateProductFormSchema,
  CreateProductFormValues,
} from "../schemas/create-product.schema";
import { createProductApi } from "../api/create-product.api";
import { updateProductApi } from "../api/update-product.api";
import {
  UpdateProductFormSchema,
  UpdateProductFormValues,
} from "../schemas/update-product.schema";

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
  const [isPending, setIsPending] = useState(false);
  const router = useRouter();

  const form = useForm<CreateProductFormValues | UpdateProductFormValues>({
    initialValues: initialValues ?? {
      name: "",
      type: "",
      stock: 0,
      price: 0,
    },
    validate: zod4Resolver(
      isEditing ? UpdateProductFormSchema : CreateProductFormSchema,
    ),
  });

  const handleSubmit = async (
    values: CreateProductFormValues | UpdateProductFormValues,
  ) => {
    setIsPending(true);

    if (isEditing && initialValues?.id) {
      const result = await updateProductApi({
        ...values,
        id: initialValues.id,
      } as UpdateProductFormValues);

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
        title: "Producto Actualizado",
        message: `El producto ${values.name} ha sido actualizado correctamente.`,
        color: "green",
        icon: <IconCheck size={18} />,
      });
    } else {
      const result = await createProductApi(values as CreateProductFormValues);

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
        title: "Producto Creado",
        message: `El producto ${values.name} ha sido añadido al inventario.`,
        color: "green",
        icon: <IconCheck size={18} />,
      });
    }

    form.reset();
    setIsPending(false);
    onSuccess?.();
    router.refresh();
  };

  return (
    <div style={{ position: "relative" }}>
      <LoadingOverlay visible={isPending} />
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack>
          <TextInput
            label="Nombre del Producto"
            placeholder="Ej: Silla con brazos"
            required
            {...form.getInputProps("name")}
          />

          <TextInput
            label="Tipo de Producto"
            placeholder="Ej: CHAIR, MESA, MANTEL"
            required
            {...form.getInputProps("type")}
          />

          <Group grow>
            <NumberInput
              label="Stock Inicial"
              min={0}
              {...form.getInputProps("stock")}
            />
            <NumberInput
              label="Precio Base"
              placeholder="0.00"
              prefix="$"
              decimalScale={2}
              fixedDecimalScale
              min={0}
              {...form.getInputProps("price")}
            />
          </Group>

          <Group justify="flex-end" mt="md">
            <Button
              type="submit"
              leftSection={<IconDeviceFloppy size={18} />}
              loading={isPending}
            >
              {isEditing ? "Guardar Cambios" : "Guardar Producto"}
            </Button>
          </Group>
        </Stack>
      </form>
    </div>
  );
}
