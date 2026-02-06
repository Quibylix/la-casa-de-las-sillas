"use client";

import { Button, Modal } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconEdit } from "@tabler/icons-react";
import { OrderForm } from "./order-form.component";
import { UpdateOrderFormValues } from "../schemas/update-order.schema";

type Props = {
  initialValues: UpdateOrderFormValues;
};

export function EditOrderAction({ initialValues }: Props) {
  const [opened, { open, close }] = useDisclosure(false);

  return (
    <>
      <Modal
        opened={opened}
        onClose={close}
        title="Editar Detalles de la Orden"
        size="lg"
      >
        <OrderForm isEditing initialValues={initialValues} />
      </Modal>

      <Button
        variant="light"
        leftSection={<IconEdit size={16} />}
        onClick={open}
      >
        Editar Orden
      </Button>
    </>
  );
}
