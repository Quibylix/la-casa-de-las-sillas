"use client";

import { Box, Button, Title } from "@mantine/core";
import { useForm } from "@mantine/form";

export function {{Name}}() {
  const form = useForm({
    initialValues: {
      // Add initial values here
    },
  });

  return (
    <Box>
      <Title order={2}>{{Name}}</Title>
      <form onSubmit={form.onSubmit((values) => console.log(values))}>
        {/* Add form inputs here */}
        <Button type="submit" mt="md">Submit</Button>
      </form>
    </Box>
  );
}
