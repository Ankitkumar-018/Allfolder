"use client";

import { useSession } from "next-auth/react";
import { ROLE_ORDER, type Role } from "@/types";

function rank(role: Role | undefined): number {
  return role ? ROLE_ORDER.indexOf(role) : -1;
}

export function useRole() {
  const { data: session } = useSession();
  const role = (session as unknown as { role?: Role })?.role;
  return {
    role,
    isAdmin: rank(role) >= ROLE_ORDER.indexOf("Curriculum Admin"),
    isSuperadmin: role === "Superadmin",
  };
}
