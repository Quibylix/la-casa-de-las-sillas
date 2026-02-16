import { getOrderService } from "@/features/orders/services/get-order.service";
import { listProductsService } from "@/features/products/services/list-products.service";
import { OrderDetailView } from "@/features/orders/components/order-detail.component";
import { Container, Title, Stack, Alert } from "@mantine/core";
import { IconAlertCircle } from "@tabler/icons-react";
import { notFound } from "next/navigation";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function OrderDetailPage({ params }: Props) {
  const { id } = await params;
  const [orderResult, productsResult] = await Promise.all([
    getOrderService(id),
    listProductsService(),
  ]);

  if (orderResult.isErr()) {
    return (
      <Container size="xl" py="xl">
        <Alert icon={<IconAlertCircle size={16} />} title="Error" color="red">
          {orderResult.error}
        </Alert>
      </Container>
    );
  }

  const order = orderResult.value;
  const products =
    productsResult.isOk() && "data" in productsResult.value
      ? productsResult.value.data
      : [];

  if (!order) {
    notFound();
  }

  return (
    <Container size="xl" py="xl">
      <Stack gap="lg">
        <Title order={1}>Detalle de Orden</Title>
        <OrderDetailView order={order} products={products} />
      </Stack>
    </Container>
  );
}
