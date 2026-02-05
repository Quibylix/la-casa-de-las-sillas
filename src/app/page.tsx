import { Container, Title, Text, Button, Group, Stack } from "@mantine/core";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function Home() {
  const session = await getServerSession();

  if (!session) {
    redirect("/auth/login");
  }

  return (
    <Container size="md" py="xl">
      <Stack gap="xl" align="center" mt="xl">
        <Title order={1}>La Casa de las Sillas</Title>
        <Text size="lg" c="dimmed">Management System</Text>
        
        <Group>
          <Link href="/orders" style={{ textDecoration: 'none' }}>
            <Button component="div" variant="light" size="lg">
              View Orders
            </Button>
          </Link>
          <Link href="/orders/new" style={{ textDecoration: 'none' }}>
            <Button component="div" size="lg">
              Create New Order
            </Button>
          </Link>
        </Group>
      </Stack>
    </Container>
  );
}