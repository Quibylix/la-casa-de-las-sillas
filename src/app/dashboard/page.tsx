import {
  Container,
  Text,
  Button,
  Group,
  Stack,
  Title,
  Grid,
  GridCol,
  Paper,
  Divider,
} from "@mantine/core";
import Link from "next/link";
import { getDashboardStatsService } from "@/features/orders/services/get-dashboard-stats.service";
import { DashboardStats } from "@/features/orders/components/dashboard-stats.component";
import { ListOrders } from "@/features/orders/components/list-orders.component";
import { IconPlus } from "@tabler/icons-react";

export default async function Home() {
  const result = await getDashboardStatsService();

  if (result.isErr()) {
    return (
      <Container size="xl" py="xl">
        <Text c="red">Error: {result.error}</Text>
      </Container>
    );
  }

  const {
    toDeliverToday,
    toReceiveToday,
    pendingBalance,
    deliveriesToday,
    returnsToday,
    recentOrders,
  } = result.value;

  return (
    <Container size="xl" py="xl">
      <Stack gap="xl">
        <Group justify="space-between">
          <div>
            <Title order={2}>Panel de Control</Title>
            <Text c="dimmed" size="sm">
              Resumen operativo para el día de hoy
            </Text>
          </div>
          <Link href="/orders/new" style={{ textDecoration: "none" }}>
            <Button component="div" leftSection={<IconPlus size={18} />}>
              Nueva Orden
            </Button>
          </Link>
        </Group>

        <DashboardStats
          toDeliver={toDeliverToday}
          toReceive={toReceiveToday}
          pendingBalance={pendingBalance}
        />

        <Grid gutter="xl">
          <GridCol span={{ base: 12, md: 6 }}>
            <Paper withBorder p="md" radius="md">
              <Title order={4} mb="md">
                Salidas de Hoy (Por Retirar)
              </Title>
              {deliveriesToday.length > 0 ? (
                <ListOrders orders={deliveriesToday} />
              ) : (
                <Text size="sm" c="dimmed" ta="center" py="xl">
                  No hay entregas programadas para hoy
                </Text>
              )}
            </Paper>
          </GridCol>

          <GridCol span={{ base: 12, md: 6 }}>
            <Paper withBorder p="md" radius="md">
              <Title order={4} mb="md">
                Entradas de Hoy (Por Recibir)
              </Title>
              {returnsToday.length > 0 ? (
                <ListOrders orders={returnsToday} />
              ) : (
                <Text size="sm" c="dimmed" ta="center" py="xl">
                  No se esperan devoluciones para hoy
                </Text>
              )}
            </Paper>
          </GridCol>

          <GridCol span={12}>
            <Divider
              label="Actividad Reciente"
              labelPosition="center"
              my="md"
            />
            <Paper withBorder p="md" radius="md">
              <Group justify="space-between" mb="md">
                <Title order={4}>Últimas Órdenes Registradas</Title>
                <Link href="/orders" style={{ textDecoration: "none" }}>
                  <Button component="div" variant="subtle" size="xs">
                    Ver todas
                  </Button>
                </Link>
              </Group>
              <ListOrders orders={recentOrders} />
            </Paper>
          </GridCol>
        </Grid>
      </Stack>
    </Container>
  );
}
