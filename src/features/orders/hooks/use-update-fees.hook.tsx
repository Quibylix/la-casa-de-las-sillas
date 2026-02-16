import { useState } from "react";
import { useForm } from "@mantine/form";
import { zod4Resolver } from "mantine-form-zod-resolver";
import { notifications } from "@mantine/notifications";
import { useRouter } from "next/navigation";
import { IconCheck } from "@tabler/icons-react";
import dayjs from "dayjs";

import { calculateTotal } from "../utils/calculate-total.util";
import {
  UpdateFeesFormSchema,
  UpdateFeesFormValues,
} from "../schemas/update-fees.schema";
import { updateFeesApi } from "../api/update-fees.api";

type UseUpdateFeesProps = {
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
  onSuccess?: () => void;
};

export function useUpdateFees({
  orderId,
  initialLateFee,
  initialDamageFee,
  returnDate,
  items,
  onSuccess,
}: UseUpdateFeesProps) {
  const [isPending, setIsPending] = useState(false);
  const [confirmationData, setConfirmationData] = useState<{
    message: string;
    values: UpdateFeesFormValues;
  } | null>(null);
  const router = useRouter();

  const form = useForm<UpdateFeesFormValues>({
    initialValues: {
      lateFee: initialLateFee / 100,
      damageFee: initialDamageFee / 100,
    },
    validate: zod4Resolver(UpdateFeesFormSchema),
  });

  const handleAutoCalculate = () => {
    const today = dayjs().startOf("day");
    const expectedReturn = dayjs(returnDate).startOf("day");

    const delayDays = today.diff(expectedReturn, "day");

    if (delayDays <= 0) {
      form.setFieldValue("lateFee", 0);
      return;
    }

    const calculationItems = items.map((item) => ({
      type: item.product.type,
      quantity: item.quantity,
      priceAtMoment: item.priceAtMoment,
    }));

    const calculatedLateFee = calculateTotal({
      items: calculationItems,
      daysRented: delayDays,
    });

    form.setFieldValue("lateFee", calculatedLateFee / 100);
  };

  const handleSubmit = async (
    values: UpdateFeesFormValues,
    forceAdjust = false,
  ) => {
    setIsPending(true);

    const parsedResult = UpdateFeesFormSchema.safeParse(values);
    if (!parsedResult.success) {
      notifications.show({
        title: "Error de Validación",
        message: "Por favor, ingresa recargos válidos.",
        color: "red",
      });
      setIsPending(false);
      return;
    }

    const result = await updateFeesApi({
      orderId,
      lateFee: Math.round(parsedResult.data.lateFee * 100),
      damageFee: Math.round(parsedResult.data.damageFee * 100),
      forceAdjustPaid: forceAdjust,
    });

    if (result.isErr()) {
      notifications.show({
        title: "Error",
        message: result.error,
        color: "red",
      });
      setIsPending(false);
      return;
    }

    const data = result.value;
    if (data.needsConfirmation && data.message) {
      setConfirmationData({ message: data.message, values });
      setIsPending(false);
      return;
    }

    notifications.show({
      title: "Recargos Actualizados",
      message: "Los recargos han sido aplicados correctamente.",
      color: "green",
      icon: <IconCheck size={18} />,
    });

    onClose();
    setIsPending(false);
  };

  const onClose = () => {
    setConfirmationData(null);
    onSuccess?.();
    router.refresh();
  };

  return {
    form,
    isPending,
    confirmationData,
    setConfirmationData,
    handleAutoCalculate,
    handleSubmit,
    onClose,
  };
}
