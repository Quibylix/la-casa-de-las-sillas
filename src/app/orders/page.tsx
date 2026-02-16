import { Container, Title, Stack } from "@mantine/core";
import { listOrdersService } from "@/features/orders/services/list-orders.service";
import { ListOrders } from "@/features/orders/components/list-orders.component";

export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const result = await listOrdersService();

  if (result.isErr()) {
    return (
      <Container size="xl" py="xl">
        <Title order={1}>Error al cargar las órdenes</Title>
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
        <Title order={1}>Órdenes</Title>
        <ListOrders orders={response.data} />
      </Stack>
    </Container>
  );
}
