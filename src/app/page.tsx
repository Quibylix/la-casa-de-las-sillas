import { OrderForm } from "@/features/orders/components/order-form.component";
import { Container, Title } from "@mantine/core";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await getServerSession();

  if (!session) {
    redirect("/auth/login");
  }

  return (
    <Container>
      <Title>La Casa de las Sillas</Title>
      <OrderForm />
    </Container>
  );
}
