import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/auth/login",
  },
});

export const config = {
  matcher: [
    "/((?!$|api|auth|_next/static|_next/image|favicon.ico|manifest.json|manifest.webmanifest|icon-192x192.png|icon-512x512.png).*)",
  ],
};
