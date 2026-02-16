import { Container, Title, Stack, Button, Text } from "@mantine/core";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function LandingPage() {
  const session = await getServerSession();

  if (session) {
    redirect("/dashboard");
  }

  return (
    <Container size="xl" py={100}>
      <Stack align="center" gap="xl">
        <Title order={1} size={60} ta="center">
          La Casa de las Sillas
        </Title>
        <Text size="xl" c="dimmed" ta="center" maw={600}>
          Sistema de gestión profesional para alquiler de mobiliario. Administra
          tus órdenes, clientes e inventario de forma eficiente.
        </Text>
        <Link href="/auth/login" style={{ textDecoration: "none" }}>
          <Button size="xl" radius="md">
            Acceder al Sistema
          </Button>
        </Link>
      </Stack>
    </Container>
  );
}
