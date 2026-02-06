"use client";

import { ActionIcon, Modal, Tooltip } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconEdit } from "@tabler/icons-react";
import { ProductForm } from "./product-form.component";
import { Product } from "../schemas/list-products.schema";

type Props = {
  product: Product;
};

export function EditProductAction({ product }: Props) {
  const [opened, { open, close }] = useDisclosure(false);

  const initialValues = {
    id: product.id,
    name: product.name,
    type: product.type,
    stock: product.stock,
    price: product.price / 100, // Convert to dollars for form
  };

  return (
    <>
      <Modal opened={opened} onClose={close} title="Editar Producto" centered>
        <ProductForm
          isEditing
          initialValues={initialValues}
          onSuccess={close}
        />
      </Modal>

      <Tooltip label="Editar producto">
        <ActionIcon variant="light" color="blue" onClick={open}>
          <IconEdit size={16} />
        </ActionIcon>
      </Tooltip>
    </>
  );
}
