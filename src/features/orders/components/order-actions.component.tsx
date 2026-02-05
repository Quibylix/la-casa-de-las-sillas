"use client";

import {
  Button,
  Menu,
  MenuTarget,
  MenuDropdown,
  MenuItem,
  Modal,
  Text,
  Stack,
  Group,
  Tooltip,
} from "@mantine/core";
import { OrderStatus } from "@/lib/db/types";
import {
  IconPackageExport,
  IconPackageImport,
  IconX,
  IconAlertTriangle,
  IconChevronDown,
  IconCircleCheck,
} from "@tabler/icons-react";
import { useState } from "react";
import { notifications } from "@mantine/notifications";
import { useRouter } from "next/navigation";
import { ApiResponse } from "@/lib/api";
import { err, ok, ResultAsync } from "neverthrow";
import {
  UpdateOrderStatusResponse,
  UpdateOrderStatusResponseSchema,
} from "../schemas/update-order-status.schema";

type Props = {
  orderId: string;
  currentStatus: OrderStatus;
  totalPrice: number;
  lateFee: number;
  damageFee: number;
  totalPaid: number;
};

export function OrderActions({
  orderId,
  currentStatus,
  totalPrice,
  lateFee,
  damageFee,
  totalPaid,
}: Props) {
  const [isPending, setIsPending] = useState(false);
  const [confirmStatus, setConfirmStatus] = useState<OrderStatus | null>(null);
  const router = useRouter();

  const finalTotal = totalPrice + lateFee + damageFee;
  const hasPendingBalance = totalPaid < finalTotal;

  const handleUpdateStatus = async (status: OrderStatus) => {
    setIsPending(true);
    setConfirmStatus(null);

    const result = await ResultAsync.fromThrowable(
      async () => {
        const res = await fetch("/api/orders/update-status", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: orderId, status }),
        });
        return (await res.json()) as ApiResponse<UpdateOrderStatusResponse>;
      },
      (error) => (error instanceof Error ? error.message : "Error de red"),
    )()
      .andThen((res) => (res.error ? err(res.error) : ok(res.data)))
      .andThen((data) => {
        const validation = UpdateOrderStatusResponseSchema.safeParse(data);
        return validation.success
          ? ok(validation.data)
          : err("Respuesta del servidor inválida");
      });

    result.match(
      () => {
        notifications.show({
          title: "Estado Actualizado",
          message: "El estado de la orden ha sido actualizado correctamente.",
          color: "green",
          icon: <IconCircleCheck size={18} />,
        });
        router.refresh();
      },
      (error) => {
        notifications.show({
          title: "Error",
          message: error,
          color: "red",
        });
      },
    );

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

  const options: {
    label: string;
    status: OrderStatus;
    icon: React.ReactNode;
    color?: string;
    disabled?: boolean;
    tooltip?: string;
  }[] = [];

  if (currentStatus === OrderStatus.RESERVED) {
    options.push({
      label: "Marcar como Retirado",
      status: OrderStatus.PICKED_UP,
      icon: <IconPackageExport size={16} />,
      color: "yellow",
    });
    options.push({
      label: "Cancelar Orden",
      status: OrderStatus.CANCELLED,
      icon: <IconX size={16} />,
      color: "red",
    });
  } else if (currentStatus === OrderStatus.PICKED_UP) {
    options.push({
      label: "Devolución Exitosa",
      status: OrderStatus.RETURNED,
      icon: <IconPackageImport size={16} />,
      color: "green",
      disabled: hasPendingBalance,
      tooltip: hasPendingBalance
        ? "Registre el pago total antes de devolver"
        : undefined,
    });
    options.push({
      label: "Devolución con Problemas",
      status: OrderStatus.RETURNED_WITH_ISSUES,
      icon: <IconAlertTriangle size={16} />,
      color: "orange",
    });
    options.push({
      label: "Cancelar Orden",
      status: OrderStatus.CANCELLED,
      icon: <IconX size={16} />,
      color: "red",
    });
  } else if (currentStatus === OrderStatus.RETURNED_WITH_ISSUES) {
    options.push({
      label: "Resolver Devolución",
      status: OrderStatus.RETURNED,
      icon: <IconCircleCheck size={16} />,
      color: "green",
      disabled: hasPendingBalance,
      tooltip: hasPendingBalance
        ? "Registre el pago total antes de resolver"
        : undefined,
    });
  } else if (currentStatus === OrderStatus.CANCELLED) {
    options.push({
      label: "Re-activar Reserva",
      status: OrderStatus.RESERVED,
      icon: <IconPackageExport size={16} />,
      color: "blue",
    });
  }

  if (options.length === 0) return null;

  return (
    <>
      <Modal
        opened={confirmStatus !== null}
        onClose={() => setConfirmStatus(null)}
        title="Confirmar Devolución"
        centered
      >
        <Stack>
          <Text size="sm">
            ¿Estás seguro de marcar esta orden como devuelta? Esta acción no se
            puede deshacer.
          </Text>
          <Group justify="flex-end">
            <Button
              color="red"
              variant="subtle"
              onClick={() => setConfirmStatus(null)}
            >
              Cancelar
            </Button>
            <Button
              onClick={() => confirmStatus && handleUpdateStatus(confirmStatus)}
              loading={isPending}
            >
              Confirmar Devolución
            </Button>
          </Group>
        </Stack>
      </Modal>

      <Menu shadow="md" width={240}>
        <MenuTarget>
          <Button
            variant="light"
            rightSection={<IconChevronDown size={14} />}
            loading={isPending}
          >
            Cambiar Estado
          </Button>
        </MenuTarget>

        <MenuDropdown>
          {options.map((option) => {
            const item = (
              <MenuItem
                key={option.status}
                leftSection={option.icon}
                color={option.color}
                disabled={option.disabled}
                onClick={() =>
                  !option.disabled && onSelectOption(option.status)
                }
              >
                {option.label}
              </MenuItem>
            );

            if (option.tooltip) {
              return (
                <Tooltip key={option.status} label={option.tooltip}>
                  <div>{item}</div>
                </Tooltip>
              );
            }

            return item;
          })}
        </MenuDropdown>
      </Menu>
    </>
  );
}
