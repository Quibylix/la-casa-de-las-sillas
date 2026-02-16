import { Container, Title, Stack, Button, Text, Box } from "@mantine/core";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { listProductsService } from "@/features/products/services/list-products.service";
import { SimpleQuoter } from "@/features/orders/components/simple-quoter.component";

export default async function LandingPage() {
  const session = await getServerSession();

  if (session) {
    redirect("/dashboard");
  }

  const products = (await listProductsService())
    .map((res) => ("data" in res ? res.data : []))
    .unwrapOr([]);

  return (
    <Container size="xl" py={80}>
      <Stack align="center" gap={50}>
        <Stack align="center" gap="xl">
          <Title order={1} size={60} ta="center" fw={900}>
            La Casa de las Sillas
          </Title>
          <Text size="xl" c="dimmed" ta="center" maw={600}>
            Sistema de gestión profesional para alquiler de mobiliario.
            Administra tus órdenes, clientes e inventario de forma eficiente.
          </Text>
          <Link href="/auth/login" style={{ textDecoration: "none" }}>
            <Button size="xl" radius="md">
              Acceder al Sistema
            </Button>
          </Link>
        </Stack>

        <Box w="100%" mt={40}>
          <SimpleQuoter products={products} />
        </Box>
      </Stack>
    </Container>
  );
}
