"use client";

import {
  PasswordInput,
  Button,
  Paper,
  Title,
  Container,
  LoadingOverlay,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useHydrated } from "@/hooks/use-hydrated.hook";

export default function LoginPage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const form = useForm({ initialValues: { password: "" } });

  const handleSubmit = async (values: typeof form.values) => {
    const res = await signIn("credentials", {
      password: values.password,
      redirect: false,
    });

    if (res?.error) {
      form.setErrors({ password: "Contraseña incorrecta" });
    } else {
      router.push("/dashboard");
      router.refresh();
    }
  };

  return (
    <Container size={420} my={40}>
      <Title ta="center">La Casa de las Sillas</Title>
      <Paper withBorder shadow="md" p={30} mt={30} radius="md">
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <LoadingOverlay visible={!hydrated} />
          <PasswordInput
            label="Contraseña Maestra"
            placeholder="Tu contraseña"
            required
            mt="md"
            {...form.getInputProps("password")}
            disabled={!hydrated}
          />
          <Button fullWidth mt="xl" type="submit" disabled={!hydrated}>
            Entrar
          </Button>
        </form>
      </Paper>
    </Container>
  );
}
