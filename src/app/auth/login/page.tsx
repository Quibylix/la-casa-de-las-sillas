"use client";

import { PasswordInput, Button, Paper, Title, Container } from "@mantine/core";
import { useForm } from "@mantine/form";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const form = useForm({ initialValues: { password: "" } });

  const handleSubmit = async (values: typeof form.values) => {
    const res = await signIn("credentials", {
      password: values.password,
      redirect: false,
    });

    if (res?.error) {
      form.setErrors({ password: "Contraseña incorrecta" });
    } else {
      router.push("/");
      router.refresh();
    }
  };

  return (
    <Container size={420} my={40}>
      <Title ta="center">La Casa de las Sillas</Title>
      <Paper withBorder shadow="md" p={30} mt={30} radius="md">
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <PasswordInput
            label="Contraseña Maestra"
            placeholder="Tu contraseña"
            required
            mt="md"
            {...form.getInputProps("password")}
          />
          <Button fullWidth mt="xl" type="submit">
            Entrar
          </Button>
        </form>
      </Paper>
    </Container>
  );
}
