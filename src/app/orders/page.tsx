import { Container, Title, Stack } from "@mantine/core";
import { listOrdersService } from "@/features/orders/services/list-orders.service";
import { ListOrders } from "@/features/orders/components/list-orders.component";

export default async function OrdersPage() {
  const result = await listOrdersService();

  if (result.isErr()) {
    return (
      <Container size="xl" py="xl">
        <Title order={1}>Error loading orders</Title>
      </Container>
    );
  }

  return (
    <Container size="xl" py="xl">
      <Stack gap="lg">
        <Title order={1}>Orders</Title>
        <ListOrders orders={result.value} />
      </Stack>
    </Container>
  );
}
