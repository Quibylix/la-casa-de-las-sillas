"use client";

import {
  Table,
  TableTr,
  TableTd,
  TableThead,
  TableTbody,
  TableTh,
  Text,
  TableScrollContainer,
  Paper,
  Badge,
  Group,
} from "@mantine/core";
import { Product } from "../schemas/list-products.schema";
import { EditProductAction } from "./edit-product-action.component";
import { DeleteProductAction } from "./delete-product-action.component";

type Props = {
  products: Product[];
};

export function ListProducts({ products }: Props) {
  const rows = products.map((product) => (
    <TableTr key={product.id}>
      <TableTd>
        <Text fw={500}>{product.name}</Text>
        <Text size="xs" c="dimmed">
          {product.slug}
        </Text>
      </TableTd>
      <TableTd>
        <Badge variant="light" color="gray">
          {product.type}
        </Badge>
      </TableTd>
      <TableTd>
        <Text fw={700}>{product.stock}</Text>
      </TableTd>
      <TableTd>
        <Text fw={700}>${(product.price / 100).toFixed(2)}</Text>
      </TableTd>
      <TableTd>
        <Group gap="xs">
          <EditProductAction product={product} />
          <DeleteProductAction
            productId={product.id}
            productName={product.name}
          />
        </Group>
      </TableTd>
    </TableTr>
  ));

  return (
    <Paper withBorder radius="md">
      <TableScrollContainer minWidth={600}>
        <Table striped highlightOnHover verticalSpacing="sm">
          <TableThead>
            <TableTr>
              <TableTh>Producto</TableTh>
              <TableTh>Tipo</TableTh>
              <TableTh>Stock Total</TableTh>
              <TableTh>Precio Base</TableTh>
              <TableTh>Acciones</TableTh>
            </TableTr>
          </TableThead>
          <TableTbody>{rows}</TableTbody>
        </Table>
      </TableScrollContainer>
    </Paper>
  );
}
