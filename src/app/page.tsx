import { Container, Text, Button, Group, Stack } from "@mantine/core";
import Link from "next/link";

export default async function Home() {
  return (
    <Container size="md" py="xl">
      <Stack gap="xl" align="center" mt="xl">
        <Text size="xl" fw={700}>
          Bienvenido al Sistema de Gestión
        </Text>

        <Group>
          <Link href="/orders" style={{ textDecoration: "none" }}>
            <Button component="div" variant="light" size="lg">
              Ver Órdenes
            </Button>
          </Link>
          <Link href="/orders/new" style={{ textDecoration: "none" }}>
            <Button component="div" size="lg">
              Crear Nueva Orden
            </Button>
          </Link>
        </Group>
      </Stack>
    </Container>
  );
}
