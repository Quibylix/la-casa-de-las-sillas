import { SimpleGrid, Paper, Group, Text, ThemeIcon } from "@mantine/core";
import {
  IconPackageExport,
  IconPackageImport,
  IconCash,
} from "@tabler/icons-react";

type Props = {
  toDeliver: number;
  toReceive: number;
  pendingBalance: number;
};

export function DashboardStats({
  toDeliver,
  toReceive,
  pendingBalance,
}: Props) {
  const stats = [
    {
      title: "Entregas para Hoy",
      value: toDeliver,
      icon: IconPackageExport,
      color: "blue",
    },
    {
      title: "Devoluciones Esperadas",
      value: toReceive,
      icon: IconPackageImport,
      color: "teal",
    },
    {
      title: "Saldo Pendiente Total",
      value: `$${(pendingBalance / 100).toFixed(2)}`,
      icon: IconCash,
      color: "red",
    },
  ];

  return (
    <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
      {stats.map((stat) => (
        <Paper withBorder p="md" radius="md" key={stat.title}>
          <Group justify="space-between">
            <div>
              <Text c="dimmed" tt="uppercase" fw={700} fz="xs">
                {stat.title}
              </Text>
              <Text fw={700} fz="xl">
                {stat.value}
              </Text>
            </div>
            <ThemeIcon color="gray" variant="light" size={38} radius="md">
              <stat.icon
                size={22}
                style={{ color: `var(--mantine-color-${stat.color}-6)` }}
              />
            </ThemeIcon>
          </Group>
        </Paper>
      ))}
    </SimpleGrid>
  );
}
