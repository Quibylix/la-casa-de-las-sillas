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
  Autocomplete,
} from "@mantine/core";
import { useEffect, useRef, useState } from "react";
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
import { getProductTypesApi } from "../api/get-product-types.api";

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
  const [existingTypes, setExistingTypes] = useState<string[]>([]);
  const router = useRouter();

  const DEBOUNCE_DELAY = 500;
  const typesTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    getProductTypesApi().then((result) => {
      if (result.isOk()) {
        setExistingTypes(result.value);
      }
    });
  }, []);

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
    onValuesChange: (values, prevValues) => {
      if (values.type !== prevValues.type) {
        if (typesTimerRef.current) {
          clearTimeout(typesTimerRef.current);
        }

        typesTimerRef.current = setTimeout(async () => {
          const result = await getProductTypesApi();
          if (result.isOk()) {
            setExistingTypes(result.value);
          }
        }, DEBOUNCE_DELAY);
      }
    },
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

          <Autocomplete
            label="Tipo de Producto"
            placeholder="Ej: CHAIR, MESA, MANTEL"
            required
            data={existingTypes}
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
              variant="subtle"
              color="red"
              onClick={onSuccess}
              disabled={isPending}
            >
              Cancelar
            </Button>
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
