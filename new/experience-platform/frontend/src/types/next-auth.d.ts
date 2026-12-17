import type { Role } from "@/types";

declare module "next-auth/jwt" {
  interface JWT {
    role?: Role;
    backendToken?: string;
  }
}

declare module "next-auth" {
  interface Session {
    role?: Role;
    backendToken?: string;
  }

  interface User {
    role?: Role;
    backendToken?: string;
  }
}
