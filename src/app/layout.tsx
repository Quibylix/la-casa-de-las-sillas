import "@mantine/core/styles.css";
import "@mantine/dates/styles.css";

import type { Metadata } from "next";
import {
  mantineHtmlProps,
  MantineProvider,
  ColorSchemeScript,
} from "@mantine/core";

export const metadata: Metadata = {
  title: "La Casa de las Sillas",
  description: "La Casa de las Sillas",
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
        <MantineProvider>{children}</MantineProvider>
      </body>
    </html>
  );
}
