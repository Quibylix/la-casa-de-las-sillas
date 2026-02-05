import { Container, Title, Stack } from "@mantine/core";
import { getOrdersAction } from "@/features/orders/actions/list-orders.action";
import { ListOrders } from "@/features/orders/components/list-orders.component";

export default async function OrdersPage() {
  const orders = await getOrdersAction();

  return (
    <Container size="xl" py="xl">
      <Stack gap="lg">
        <Title order={1}>Orders</Title>
        <ListOrders orders={orders} />
      </Stack>
    </Container>
  );
}
