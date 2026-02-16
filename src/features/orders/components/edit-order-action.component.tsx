"use client";

import { Button, Modal } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconEdit } from "@tabler/icons-react";
import { OrderForm } from "./order-form.component";
import { UpdateOrderFormValues } from "../schemas/update-order.schema";
import { Product } from "@/features/products/schemas/list-products.schema";

type Props = {
  initialValues: UpdateOrderFormValues;
  products: Product[];
};

export function EditOrderAction({ initialValues, products }: Props) {
  const [opened, { open, close }] = useDisclosure(false);

  return (
    <>
      <Modal
        opened={opened}
        onClose={close}
        title="Editar Detalles de la Orden"
        size="lg"
      >
        <OrderForm
          isEditing
          initialValues={initialValues}
          products={products}
        />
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
