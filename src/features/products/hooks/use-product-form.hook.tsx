import { useEffect, useRef, useState } from "react";
import { useForm } from "@mantine/form";
import { zod4Resolver } from "mantine-form-zod-resolver";
import { notifications } from "@mantine/notifications";
import { useRouter } from "next/navigation";
import { IconCheck } from "@tabler/icons-react";

import { createProductApi } from "../api/create-product.api";
import { updateProductApi } from "../api/update-product.api";
import { getProductTypesApi } from "../api/get-product-types.api";
import {
  CreateProductFormSchema,
  CreateProductFormValues,
} from "../schemas/create-product.schema";
import {
  UpdateProductFormSchema,
  UpdateProductFormValues,
} from "../schemas/update-product.schema";

type UseProductFormProps = {
  onSuccess?: () => void;
  initialValues?: UpdateProductFormValues;
  isEditing?: boolean;
};

export function useProductForm({
  onSuccess,
  initialValues,
  isEditing = false,
}: UseProductFormProps) {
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
      const valuesToUpdateResult = UpdateProductFormSchema.safeParse(values);

      if (!valuesToUpdateResult.success) {
        notifications.show({
          title: "Error de Validación",
          message: "Por favor, corrige los errores en el formulario.",
          color: "red",
        });
        setIsPending(false);
        return;
      }

      const result = await updateProductApi(valuesToUpdateResult.data);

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
      const valuesToCreateResult = CreateProductFormSchema.safeParse(values);

      if (!valuesToCreateResult.success) {
        notifications.show({
          title: "Error de Validación",
          message: "Por favor, corrige los errores en el formulario.",
          color: "red",
        });
        setIsPending(false);
        return;
      }

      const result = await createProductApi(valuesToCreateResult.data);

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

  return {
    form,
    isPending,
    existingTypes,
    handleSubmit,
  };
}
