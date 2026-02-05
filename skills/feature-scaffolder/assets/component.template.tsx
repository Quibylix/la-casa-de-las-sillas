import { Box, Title, Text } from "@mantine/core";

type Props = {
  // Add props here
};

export function {{Name}}({}: Props) {
  return (
    <Box>
      <Title order={2}>{{Name}}</Title>
      <Text>Component content here</Text>
    </Box>
  );
}