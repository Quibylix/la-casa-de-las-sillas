import { Container, Title, Stack } from "@mantine/core";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await getServerSession();

  if (!session) {
    redirect("/auth/login");
  }

  return (
    <Container size="md" py="xl">
      <Stack gap="xl" align="center" mt="xl">
        <Title order={1}>La Casa de las Sillas</Title>
      </Stack>
    </Container>
  );
}
