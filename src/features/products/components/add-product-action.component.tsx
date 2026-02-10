"use client";

import { Button, Modal } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconPlus } from "@tabler/icons-react";
import { ProductForm } from "./product-form.component";
import { useHydrated } from "@/hooks/use-hydrated.hook";

export function AddProductAction() {
  const [opened, { open, close }] = useDisclosure(false);
  const hydrated = useHydrated();

  return (
    <>
      <Modal
        opened={opened}
        onClose={close}
        title="Añadir Nuevo Producto"
        centered
      >
        <ProductForm onSuccess={close} />
      </Modal>

      <Button
        leftSection={<IconPlus size={18} />}
        onClick={open}
        disabled={!hydrated}
      >
        Añadir Producto
      </Button>
    </>
  );
}
