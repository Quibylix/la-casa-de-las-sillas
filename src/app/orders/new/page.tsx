import { OrderForm } from "@/features/orders/components/order-form.component";
import { Container, Title, Stack } from "@mantine/core";
import { listProductsService } from "@/features/products/services/list-products.service";

export const dynamic = "force-dynamic";

export default async function NewOrderPage() {
  const result = await listProductsService();
  const products =
    result.isOk() && "data" in result.value ? result.value.data : [];

  return (
    <Container size="sm" py="xl">
      <Stack gap="lg">
        <Title order={1}>Nueva Orden</Title>
        <OrderForm products={products} />
      </Stack>
    </Container>
  );
}
