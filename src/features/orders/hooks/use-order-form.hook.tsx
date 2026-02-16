"use client";

import { useMemo, useRef, useState } from "react";
import { useForm } from "@mantine/form";
import { zod4Resolver } from "mantine-form-zod-resolver";
import { notifications } from "@mantine/notifications";
import { useRouter } from "next/navigation";
import { IconCheck } from "@tabler/icons-react";

import { searchCustomersApi } from "@/features/customers/api/search.api";
import { Product } from "@/features/products/schemas/list-products.schema";
import { calculateTotal } from "@/features/orders/utils/calculate-total.util";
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

type UseOrderFormProps = (
  | {
      isEditing: true;
      initialValues: UpdateOrderFormValues;
    }
  | {
      isEditing?: false;
      initialValues?: undefined;
    }
) & {
  products: Product[];
};

export function useOrderForm({
  isEditing = false,
  initialValues,
  products,
}: UseOrderFormProps) {
  const [isPending, setIsPending] = useState(false);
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
    const daysRented = Number(form.values.daysRented) || 0;
    const calculationItems = form.values.items
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        return {
          type: product.type,
          quantity: Number(item.quantity) || 0,
          priceAtMoment: product.price,
        };
      })
      .filter((p) => p !== null);

    return calculateTotal({
      items: calculationItems,
      daysRented: daysRented,
    });
  }, [form.values.items, form.values.daysRented, products]);

  const handleSubmit = async (
    values: CreateOrderFormValues | UpdateOrderFormValues,
    forceAdjust = false,
  ) => {
    setIsPending(true);
    setError(null);

    const handle = async () => {
      if (isEditing && initialValues?.id) {
        const valuesToUpdateResult = UpdateOrderFormSchema.safeParse(values);

        if (!valuesToUpdateResult.success) {
          setError("Error de validación en el formulario");
          return;
        }

        const result = await updateOrderApi({
          ...valuesToUpdateResult.data,
          id: initialValues.id,
          pickupDate: valuesToUpdateResult.data.pickupDate.toISOString(),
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
            values: valuesToUpdateResult.data as CreateOrderFormValues,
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
      } else {
        const valuesToCreateResult = CreateOrderFormSchema.safeParse(values);

        if (!valuesToCreateResult.success) {
          setError("Error de validación en el formulario");
          return;
        }

        const result = await createOrderApi({
          ...valuesToCreateResult.data,
          pickupDate: valuesToCreateResult.data.pickupDate.toISOString(),
        });

        if (result.isErr()) {
          setError(result.error);
          return;
        }

        notifications.show({
          title: "Orden Registrada",
          message: `La orden para ${valuesToCreateResult.data.clientName} ha sido creada con éxito.`,
          color: "green",
          icon: <IconCheck size={18} />,
        });
        form.reset();
        router.push(`/orders/${result.value.id}`);
      }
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

  const clientKeys = useMemo(() => [...clientOptions.keys()], [clientOptions]);

  return {
    form,
    isPending,
    products,
    error,
    setError,
    confirmationData,
    setConfirmationData,
    clientOptions,
    clientKeys,
    estimatedTotal,
    productsByType,
    handleSubmit,
    setItemQuantity,
    getItemQuantity,
  };
}
