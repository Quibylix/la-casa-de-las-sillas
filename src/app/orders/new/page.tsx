import { OrderForm } from "@/features/orders/components/order-form.component";
import { Container, Title, Stack } from "@mantine/core";

export default function NewOrderPage() {
  return (
    <Container size="sm" py="xl">
      <Stack gap="lg">
        <Title order={1}>Nueva Orden</Title>
        <OrderForm />
      </Stack>
    </Container>
  );
}
