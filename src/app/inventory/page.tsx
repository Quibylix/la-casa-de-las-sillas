import { Container, Title, Stack, Group, Button } from "@mantine/core";
import { listProductsService } from "@/features/products/services/list-products.service";
import { ListProducts } from "@/features/products/components/list-products.component";
import { IconPlus } from "@tabler/icons-react";

export default async function InventoryPage() {
  const result = await listProductsService();

  if (result.isErr()) {
    return (
      <Container size="xl" py="xl">
        <Title order={1}>Error al cargar el inventario</Title>
      </Container>
    );
  }

  const response = result.value;
  if ("error" in response) {
    return (
      <Container size="xl" py="xl">
        <Title order={1}>{response.error}</Title>
      </Container>
    );
  }

  return (
    <Container size="xl" py="xl">
      <Stack gap="lg">
        <Group justify="space-between">
          <Title order={1}>Inventario de Productos</Title>
          <Button leftSection={<IconPlus size={18} />}>Nuevo Producto</Button>
        </Group>

        <ListProducts products={response.data} />
      </Stack>
    </Container>
  );
}
