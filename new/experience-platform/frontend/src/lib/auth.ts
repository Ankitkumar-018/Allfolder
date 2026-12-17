import type { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import type { Role } from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export const authOptions: AuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      // Accounts have no self-serve signup — an admin creates them with
      // `python -m app.create_user` (see docs/deployment.md). This just
      // forwards the submitted credentials to the backend and, on success,
      // carries its issued JWT through as `backendToken` so API calls can
      // send it as `Authorization: Bearer <token>`.
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const res = await fetch(`${API_BASE}/api/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: credentials.email, password: credentials.password }),
        });
        if (!res.ok) return null;

        const data = (await res.json()) as {
          accessToken: string;
          userId: number;
          email: string;
          name: string;
          role: Role;
        };

        return {
          id: String(data.userId),
          email: data.email,
          name: data.name,
          role: data.role,
          backendToken: data.accessToken,
        };
      },
    }),
  ],
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const u = user as unknown as { role: Role; backendToken: string };
        token.role = u.role;
        token.backendToken = u.backendToken;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.role = token.role as Role;
        session.backendToken = token.backendToken as string;
      }
      return session;
    },
  },
};
