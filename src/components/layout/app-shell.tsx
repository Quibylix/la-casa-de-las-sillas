"use client";

import {
  AppShell,
  AppShellHeader,
  AppShellNavbar,
  AppShellMain,
  Burger,
  Group,
  NavLink,
  Title,
  Stack,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconHome, IconList, IconPlus, IconPackage } from "@tabler/icons-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [opened, { toggle, close }] = useDisclosure();
  const pathname = usePathname();

  const isPublicPage = pathname === "/auth/login" || pathname === "/";

  if (isPublicPage) {
    return <>{children}</>;
  }

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{
        width: 300,
        breakpoint: "sm",
        collapsed: { mobile: !opened },
      }}
      padding="md"
    >
      <AppShellHeader>
        <Group h="100%" px="md">
          <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
          <Title order={3}>La Casa de las Sillas</Title>
        </Group>
      </AppShellHeader>

      <AppShellNavbar p="md">
        <Stack gap="xs">
          <Link
            href="/dashboard"
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <NavLink
              component="div"
              label="Inicio"
              leftSection={<IconHome size={16} />}
              active={pathname === "/dashboard"}
              onClick={close}
            />
          </Link>
          <Link
            href="/orders"
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <NavLink
              component="div"
              label="Órdenes"
              leftSection={<IconList size={16} />}
              active={pathname === "/orders"}
              onClick={close}
            />
          </Link>
          <Link
            href="/inventory"
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <NavLink
              component="div"
              label="Inventario"
              leftSection={<IconPackage size={16} />}
              active={pathname === "/inventory"}
              onClick={close}
            />
          </Link>
          <Link
            href="/orders/new"
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <NavLink
              component="div"
              label="Nueva Orden"
              leftSection={<IconPlus size={16} />}
              active={pathname === "/orders/new"}
              onClick={close}
            />
          </Link>
        </Stack>
      </AppShellNavbar>

      <AppShellMain>{children}</AppShellMain>
    </AppShell>
  );
}
