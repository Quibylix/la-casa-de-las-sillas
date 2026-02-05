import { getOrderService } from "@/features/orders/services/get-order.service";
import { OrderDetailView } from "@/features/orders/components/order-detail.component";
import { Container, Title, Stack, Alert } from "@mantine/core";
import { IconAlertCircle } from "@tabler/icons-react";
import { notFound } from "next/navigation";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function OrderDetailPage({ params }: Props) {
  const { id } = await params;
  const result = await getOrderService(id);

  if (result.isErr()) {
    return (
      <Container size="xl" py="xl">
        <Alert icon={<IconAlertCircle size={16} />} title="Error" color="red">
          {result.error}
        </Alert>
      </Container>
    );
  }

  const order = result.value;

  if (!order) {
    notFound();
  }

  return (
    <Container size="xl" py="xl">
      <Stack gap="lg">
        <Title order={1}>Detalle de Orden</Title>
        <OrderDetailView order={order} />
      </Stack>
    </Container>
  );
}
