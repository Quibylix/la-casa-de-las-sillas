import { useState } from "react";
import { useForm } from "@mantine/form";
import { zod4Resolver } from "mantine-form-zod-resolver";
import { notifications } from "@mantine/notifications";
import { useRouter } from "next/navigation";
import { IconCheck } from "@tabler/icons-react";

import {
  RegisterPaymentFormSchema,
  RegisterPaymentFormValues,
} from "../schemas/register-payment.schema";
import { registerPaymentApi } from "../api/register-payment.api";

type UseRegisterPaymentProps = {
  orderId: string;
  remainingAmountInCents: number;
  onSuccess?: () => void;
};

export function useRegisterPayment({
  orderId,
  remainingAmountInCents,
  onSuccess,
}: UseRegisterPaymentProps) {
  const [isPending, setIsPending] = useState(false);
  const router = useRouter();

  const form = useForm<RegisterPaymentFormValues>({
    initialValues: {
      amount: remainingAmountInCents > 0 ? remainingAmountInCents / 100 : 0,
    },
    validate: zod4Resolver(RegisterPaymentFormSchema),
  });

  const handleSubmit = async (values: RegisterPaymentFormValues) => {
    setIsPending(true);

    const parsedResult = RegisterPaymentFormSchema.safeParse(values);
    if (!parsedResult.success) {
      notifications.show({
        title: "Error de Validación",
        message: "Por favor, ingresa un monto válido.",
        color: "red",
      });
      setIsPending(false);
      return;
    }

    const amountInCents = Math.round(parsedResult.data.amount * 100);

    if (amountInCents > remainingAmountInCents) {
      form.setFieldError(
        "amount",
        `El pago no puede exceder el saldo pendiente ($${(remainingAmountInCents / 100).toFixed(2)})`,
      );
      setIsPending(false);
      return;
    }

    const result = await registerPaymentApi({ orderId, amount: amountInCents });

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
      title: "Pago Registrado",
      message: "El pago ha sido registrado correctamente.",
      color: "green",
      icon: <IconCheck size={18} />,
    });

    form.reset();
    setIsPending(false);
    onSuccess?.();
    router.refresh();
  };

  return {
    form,
    isPending,
    handleSubmit,
  };
}
