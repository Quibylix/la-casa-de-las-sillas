import "@mantine/core/styles.css";
import "@mantine/dates/styles.css";
import "@mantine/notifications/styles.css";

import type { Metadata } from "next";
import {
  mantineHtmlProps,
  MantineProvider,
  ColorSchemeScript,
} from "@mantine/core";
import { Notifications } from "@mantine/notifications";
import { AppLayout } from "@/components/layout/app-shell";
import type { Viewport } from "next";

export const metadata: Metadata = {
  title: "La Casa de las Sillas",
  description: "Sistema de gestión de inventario y reservas",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "La Casa de las Sillas",
  },
};

export const viewport: Viewport = {
  themeColor: "#228be6",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" {...mantineHtmlProps}>
      <head>
        <ColorSchemeScript />
      </head>
      <body>
        <MantineProvider>
          <Notifications />
          <AppLayout>{children}</AppLayout>
        </MantineProvider>
      </body>
    </html>
  );
}
