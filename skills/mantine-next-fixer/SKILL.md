---
name: mantine-next-fixer
description: Enforces using dotless Mantine components (e.g., TableTr instead of Table.Tr) to avoid hydration and RSC issues in Next.js. Also prevents passing functions to Client Components in RSC and ensures valid HTML.
---

# Mantine Next.js Fixer

Next.js has known issues with Mantine's compound components (e.g., `Table.Tr`). To ensure stability and avoid hydration errors, always use the direct component imports without dots.

Additionally, in React Server Components (RSC), you cannot pass functions (like the `Link` component) as props to Client Components. When wrapping Mantine components in a `Link`, ensure you change the underlying component to a `div` or `span` to avoid invalid HTML (e.g., `<a><button>`).

## 🚫 Avoid (Compound Components)
```tsx
import { Table } from '@mantine/core';

<Table.Tr>
  <Table.Td>...</Table.Td>
</Table.Tr>
```

## ✅ Prefer (Dotless Components)
```tsx
import { Table, TableTr, TableTd, TableThead, TableTbody, TableTh } from '@mantine/core';

<TableTr>
  <TableTd>...</TableTd>
</TableTr>
```

## 🚫 Avoid (Passing Functions / Invalid HTML in RSC)
```tsx
// 1. Fails in RSC because Link is a function passed to a Client Component prop
<ActionIcon component={Link} href="/path">
  <IconEye />
</ActionIcon>

// 1. Generates invalid HTML: <a><button>
<Link href="/path">
  <ActionIcon>
    <IconEye />
  </ActionIcon>
</Link>
```

## ✅ Prefer (Wrapping with valid HTML in RSC)
```tsx
// Wrap the component and use component="div" or "span" to avoid <a><button>
<Link href="/path">
  <ActionIcon component="div">
    <IconEye />
  </ActionIcon>
</Link>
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
