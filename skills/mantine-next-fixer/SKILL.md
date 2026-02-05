---
name: mantine-next-fixer
description: Enforces using dotless Mantine components (e.g., TableTr instead of Table.Tr) to avoid hydration and RSC issues in Next.js. Use when creating or editing any Mantine-based UI.
---

# Mantine Next.js Fixer

Next.js has known issues with Mantine's compound components (e.g., `Table.Tr`). To ensure stability and avoid hydration errors, always use the direct component imports without dots.

## 🚫 Avoid

```tsx
import { Table } from "@mantine/core";

<Table.Tr>
  <Table.Td>...</Table.Td>
</Table.Tr>;
```

## ✅ Prefer

```tsx
import {
  Table,
  TableTr,
  TableTd,
  TableThead,
  TableTbody,
  TableTh,
} from "@mantine/core";

<TableTr>
  <TableTd>...</TableTd>
</TableTr>;
```

## Common Conversions

- `Table.Thead` -> `TableThead`
- `Table.Tbody` -> `TableTbody`
- `Table.Tr` -> `TableTr`
- `Table.Td` -> `TableTd`
- `Table.Th` -> `TableTh`
- `Grid.Col` -> `GridCol`
- `Menu.Item` -> `MenuItem`
- `List.Item` -> `ListItem`
- `Select.Item` -> `SelectItem` (if applicable)
- `Tabs.List` -> `TabsList`
- `Tabs.Tab` -> `TabsTab`
- `Tabs.Panel` -> `TabsPanel`
- `Accordion.Item` -> `AccordionItem`
- `Accordion.Control` -> `AccordionControl`
- `Accordion.Panel` -> `AccordionPanel`
