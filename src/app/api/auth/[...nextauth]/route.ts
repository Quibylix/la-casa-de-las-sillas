import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

const handler = NextAuth({
  providers: [
    Credentials({
      name: "Acceso Inventario",
      credentials: {
        password: { label: "Contraseña", type: "password" },
      },
      authorize: async (credentials) => {
        if (credentials?.password === process.env.ADMIN_PASSWORD) {
          return { id: "admin", name: "Administrador" };
        }
        return null;
      },
    }),
  ],
  pages: {
    signIn: "/auth/login",
  },
});

export { handler as GET, handler as POST };
