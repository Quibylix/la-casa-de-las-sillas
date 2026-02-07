import { useState } from "react";
import { notifications } from "@mantine/notifications";
import { useRouter } from "next/navigation";
import { IconCircleCheck } from "@tabler/icons-react";
import { OrderStatus } from "@/lib/db/types";
import { updateOrderStatusApi } from "../api/update-order-status.api";

type UseOrderActionsProps = {
  orderId: string;
  totalPrice: number;
  lateFee: number;
  damageFee: number;
  totalPaid: number;
};

export function useOrderActions({
  orderId,
  totalPrice,
  lateFee,
  damageFee,
  totalPaid,
}: UseOrderActionsProps) {
  const [isPending, setIsPending] = useState(false);
  const [confirmStatus, setConfirmStatus] = useState<OrderStatus | null>(null);
  const router = useRouter();

  const finalTotal = totalPrice + lateFee + damageFee;
  const hasPendingBalance = totalPaid < finalTotal;

  const handleUpdateStatus = async (status: OrderStatus) => {
    setIsPending(true);
    setConfirmStatus(null);

    const result = await updateOrderStatusApi({ id: orderId, status });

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
      title: "Estado Actualizado",
      message: "El estado de la orden ha sido actualizado correctamente.",
      color: "green",
      icon: <IconCircleCheck size={18} />,
    });

    router.refresh();
    setIsPending(false);
  };

  const onSelectOption = (status: OrderStatus) => {
    if (
      status === OrderStatus.RETURNED ||
      status === OrderStatus.RETURNED_WITH_ISSUES
    ) {
      setConfirmStatus(status);
    } else {
      handleUpdateStatus(status);
    }
  };

  return {
    isPending,
    confirmStatus,
    setConfirmStatus,
    hasPendingBalance,
    handleUpdateStatus,
    onSelectOption,
  };
}
