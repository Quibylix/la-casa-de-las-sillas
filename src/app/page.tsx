import {
  Container,
  Title,
  Stack,
  Text,
  Box,
  SimpleGrid,
  ThemeIcon,
  Group,
  Button,
  Divider,
  Paper,
  AspectRatio,
} from "@mantine/core";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { listProductsService } from "@/features/products/services/list-products.service";
import { SimpleQuoter } from "@/features/orders/components/simple-quoter.component";
import {
  IconClock,
  IconCheck,
  IconStar,
  IconBrandWhatsapp,
  IconMapPin,
} from "@tabler/icons-react";
import Link from "next/link";
import { Metadata } from "next";
import heroImage from "@/assets/casadelassillas.webp";
import { preload } from "react-dom";
import "./page.css";

export const metadata: Metadata = {
  title: "Alquiler de sillas y mesas en Apastepeque | La Casa de las Sillas",
  description:
    "Ahorra al alquilar sillas y mesas para tus eventos en Apastepeque. Mobiliario resistente, limpio y listo para usar. Cotiza tu evento en segundos.",
};

export default async function LandingPage() {
  preload(heroImage.src, { as: "image", fetchPriority: "high" });
  const session = await getServerSession();

  if (session) {
    redirect("/dashboard");
  }

  const products = (await listProductsService())
    .map((res) => ("data" in res ? res.data : []))
    .unwrapOr([]);

  const storeLat = process.env.STORE_LAT;
  const storeLon = process.env.STORE_LON;

  return (
    <Box>
      <Stack
        py={{ base: 80, sm: 140 }}
        pos="relative"
        bg={`linear-gradient(rgba(0, 0, 0, 0.45), rgba(0, 0, 0, 0.45)), url(${
          heroImage.src
        }) no-repeat center/cover`}
        c="white"
        h={{ base: "100vh", md: "auto" }}
        justify="center"
      >
        <Container
          size="xl"
          style={{ textShadow: "0 4px 4px rgba(0,0,0,0.5)" }}
        >
          <Stack align="center" gap="xl" pos="relative" style={{ zIndex: 1 }}>
            <Group gap="xs">
              <IconStar
                size={16}
                color="var(--mantine-color-yellow-4)"
                fill="var(--mantine-color-yellow-4)"
              />
              <Text fw={700} tt="uppercase" lts={1} size="sm">
                Mobiliario de Celebración
              </Text>
              <IconStar
                size={16}
                color="var(--mantine-color-yellow-4)"
                fill="var(--mantine-color-yellow-4)"
              />
            </Group>
            <Title
              order={1}
              fz={{ base: 40, sm: 48 }}
              ta="center"
              fw={900}
              style={{ lineHeight: 1.1 }}
            >
              <span style={{ color: "var(--mantine-color-cyan-3)" }}>
                Sillas
              </span>{" "}
              y{" "}
              <span style={{ color: "var(--mantine-color-pink-4)" }}>
                mesas
              </span>
              <br />
              para tus celebraciones en{" "}
              <span style={{ color: "var(--mantine-color-yellow-5)" }}>
                Apastepeque
              </span>
            </Title>
            <Text size="lg" ta="center" maw={700} fw={500} opacity={0.95}>
              Alquiler de mobiliario resistente y limpio para tus cumpleaños,
              reuniones o eventos especiales.
            </Text>
            <Group mt="lg" justify="center">
              <a
                href="#quoter"
                style={{ textDecoration: "none", textShadow: "none" }}
              >
                <Button
                  component="div"
                  size="lg"
                  radius="xl"
                  px={{ base: 30, sm: 40 }}
                >
                  Ver precios
                </Button>
              </a>
              <Link
                href={`https://wa.me/${process.env.WHATSAPP_NUMBER}`}
                target="_blank"
                style={{ textDecoration: "none", textShadow: "none" }}
              >
                <Button
                  component="div"
                  size="lg"
                  variant="white"
                  color="dark"
                  radius="xl"
                  px={{ base: 30, sm: 40 }}
                >
                  Contáctanos
                </Button>
              </Link>
            </Group>
          </Stack>
        </Container>
      </Stack>
      <Container size="xl" py={100}>
        <SimpleGrid cols={{ base: 1, md: 3 }} spacing={50}>
          <Stack align="center" ta="center">
            <ThemeIcon size={64} radius="xl" color="cyan" variant="light">
              <IconMapPin size={32} />
            </ThemeIcon>
            <Text fw={800} size="xl">
              Cerca de ti
            </Text>
            <Text size="sm" c="dimmed" lh={1.6}>
              Estamos en el centro del municipio. Pasa trayendo las sillas en tu
              pick-up o camioneta y las cargamos al momento.
            </Text>
          </Stack>

          <Stack align="center" ta="center">
            <ThemeIcon size={64} radius="xl" color="pink" variant="light">
              <IconCheck size={32} />
            </ThemeIcon>
            <Text fw={800} size="xl">
              Listas para usar
            </Text>
            <Text size="sm" c="dimmed" lh={1.6}>
              Mobiliario y manteles bien cuidados, limpios y resistentes. Te
              entregamos todo listo para usar, sin complicaciones.
            </Text>
          </Stack>

          <Stack align="center" ta="center">
            <ThemeIcon size={64} radius="xl" color="yellow" variant="light">
              <IconClock size={32} />
            </ThemeIcon>
            <Text fw={800} size="xl">
              Flexibilidad Total
            </Text>
            <Text size="sm" c="dimmed" lh={1.6}>
              ¿Te salieron invitados de última hora? Escríbenos y si tenemos el
              inventario, te las llevas al momento.
            </Text>
          </Stack>
        </SimpleGrid>
      </Container>
      <Box id="quoter" bg="cyan.0" py={100}>
        <Container size="xl">
          <SimpleGrid cols={{ base: 1, lg: 2 }} spacing={80}>
            <Stack gap="xl">
              <Box>
                <Text c="cyan.7" fw={800} tt="uppercase" lts={1} mb="xs">
                  Transparencia Total
                </Text>
                <Title order={2} size={48} lh={1.1} mb="md">
                  Cotiza tu evento <br /> en segundos
                </Title>
              </Box>

              <Text size="lg" c="gray.7" lh={1.6}>
                A nosotros tampoco nos gusta tener que adivinar precios.
                Selecciona tus productos, ajusta los días de renta y recibe un
                presupuesto.
              </Text>

              <Stack gap="md">
                <Group gap="md">
                  <ThemeIcon color="pink" radius="xl" size="sm">
                    <IconCheck size={12} />
                  </ThemeIcon>
                  <Text fw={600}>Elige cuántas sillas y mesas necesitas</Text>
                </Group>
                <Group gap="md">
                  <ThemeIcon color="cyan" radius="xl" size="sm">
                    <IconCheck size={12} />
                  </ThemeIcon>
                  <Text fw={600}>Ajusta los días que las tendrás</Text>
                </Group>
                <Group gap="md">
                  <ThemeIcon color="yellow" radius="xl" size="sm">
                    <IconCheck size={12} />
                  </ThemeIcon>
                  <Text fw={600}>Recibe un presupuesto inmediato</Text>
                </Group>
              </Stack>
            </Stack>
            <SimpleQuoter products={products} />
          </SimpleGrid>
        </Container>
      </Box>

      {storeLat && storeLon && (
        <Box py={100} bg="gray.0">
          <Container size="lg">
            <Stack gap="xl">
              <Box ta="center">
                <Text c="cyan.7" fw={800} tt="uppercase" lts={1} mb="xs">
                  Visítanos
                </Text>
                <Title order={2} size={48}>
                  Nuestra ubicación
                </Title>
                <Text size="lg" c="dimmed" mt="md">
                  Pasa por tus sillas y mesas directamente a nuestro local.
                </Text>
              </Box>
              <Paper withBorder radius="md" style={{ overflow: "hidden" }}>
                <AspectRatio ratio={16 / 9} maw="100%">
                  <iframe
                    src={`https://maps.google.com/maps?q=${storeLat},${storeLon}&hl=es&z=16&output=embed`}
                    title="Ubicación de La Casa de las Sillas"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                  />
                </AspectRatio>
              </Paper>
            </Stack>
          </Container>
        </Box>
      )}

      <Box py={100} bg="white">
        <Container size="xl">
          <Paper
            p={60}
            radius="32px"
            bg="dark"
            style={{
              backgroundImage:
                "linear-gradient(45deg, var(--mantine-color-pink-9), var(--mantine-color-cyan-9))",
              color: "white",
            }}
          >
            <Stack align="center" gap="xl">
              <Title order={3} size={42} ta="center">
                ¿Listo para empezar?
              </Title>
              <Text ta="center" maw={600} size="lg" opacity={0.9}>
                Envíanos un mensaje para asegurar que tenemos espacio para tu
                fecha. Te responderemos lo más rápido posible.
              </Text>
              <Link
                href={`https://wa.me/${process.env.WHATSAPP_NUMBER}`}
                target="_blank"
              >
                <Button
                  component="div"
                  size="md"
                  color="green"
                  radius="xl"
                  fw={800}
                  styles={{ label: { whiteSpace: "wrap" } }}
                  maw="100%"
                  h="auto"
                  py="sm"
                  px="lg"
                  leftSection={<IconBrandWhatsapp size={24} />}
                >
                  Escríbenos por WhatsApp
                </Button>
              </Link>
            </Stack>
          </Paper>

          <Divider my={60} />

          <Group justify="center">
            <Stack gap={0} ta="center">
              <Text fw={900} size="xl" lts={-1}>
                LA CASA DE LAS SILLAS
              </Text>
              <Text size="xs" c="dimmed">
                La solución rápida para tus eventos en Apastepeque.
              </Text>
            </Stack>
          </Group>
        </Container>
      </Box>
    </Box>
  );
}
