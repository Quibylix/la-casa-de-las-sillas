"use client";

import {
  ActionIcon,
  Modal,
  Tooltip,
  Text,
  Group,
  Button,
  Stack,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconTrash, IconAlertTriangle } from "@tabler/icons-react";
import { useState } from "react";
import { notifications } from "@mantine/notifications";
import { useRouter } from "next/navigation";
import { deleteProductApi } from "../api/delete-product.api";

type Props = {
  productId: string;
  productName: string;
};

export function DeleteProductAction({ productId, productName }: Props) {
  const [opened, { open, close }] = useDisclosure(false);
  const [isPending, setIsPending] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    setIsPending(true);
    const result = await deleteProductApi({ id: productId });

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
      title: "Producto Eliminado",
      message: `El producto ${productName} ha sido eliminado.`,
      color: "green",
    });

    setIsPending(false);
    close();
    router.refresh();
  };

  return (
    <>
      <Modal
        opened={opened}
        onClose={close}
        title="Confirmar Eliminación"
        centered
      >
        <Stack>
          <Group gap="xs">
            <IconAlertTriangle color="orange" />
            <Text size="sm">
              ¿Estás seguro de que deseas eliminar <b>{productName}</b>? El
              producto dejará de estar disponible para nuevas órdenes.
            </Text>
          </Group>
          <Group justify="flex-end">
            <Button
              variant="subtle"
              color="red"
              onClick={close}
              disabled={isPending}
            >
              Cancelar
            </Button>
            <Button color="red" onClick={handleDelete} loading={isPending}>
              Eliminar Producto
            </Button>
          </Group>
        </Stack>
      </Modal>

      <Tooltip label="Eliminar producto">
        <ActionIcon variant="light" color="red" onClick={open}>
          <IconTrash size={16} />
        </ActionIcon>
      </Tooltip>
    </>
  );
}
