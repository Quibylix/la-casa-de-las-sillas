import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "La Casa de las Sillas",
    short_name: "LCDS",
    description:
      "Sistema de gestión de inventario y reservas para La Casa de las Sillas",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#228be6",
    icons: [
      {
        src: "/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
