import { z } from "zod";

/**
 * Helper to handle Mantine NumberInput values which can be string or number.
 * Uses Zod v4 'error' parameter for simplified error messages.
 */
export const numericSchema = (label: string) =>
  z
    .union([
      z.number(`${label} debe ser un número`),
      z.string(`${label} debe ser un número`),
    ])
    .refine((val) => val !== "", { error: `${label} es requerido` })
    .transform((val) => (typeof val === "string" ? Number(val) : val))
    .refine((val) => !isNaN(val) && isFinite(val), {
      error: `${label} debe ser un número válido`,
    });
