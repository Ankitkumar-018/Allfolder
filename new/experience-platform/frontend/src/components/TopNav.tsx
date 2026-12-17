"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Eye } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { ThemeToggle } from "@/components/ThemeToggle";
import { usePresentMode } from "@/components/PresentModeProvider";
import { useRole } from "@/hooks/useRole";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/batches", label: "Batches" },
  { href: "/hosts", label: "Hosts" },
  { href: "/history", label: "History" },
  { href: "/corrections", label: "Corrections" },
  { href: "/users", label: "User Management", adminOnly: true },
];

export function TopNav() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { isAdmin } = useRole();
  const { present, toggle } = usePresentMode();

  const name = session?.user?.name ?? "Guest";
  const role = (session as unknown as { role?: string })?.role;
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="flex h-14 items-center gap-6 border-b bg-background px-6">
      <Link href="/batches" className="text-lg font-extrabold tracking-tight text-foreground">
        EXPERIENCE<span className="text-primary">.</span>
      </Link>

      <nav className="flex items-center gap-1">
        {NAV.filter((item) => !item.adminOnly || isAdmin).map((item) => {
          const active = pathname === item.href || pathname?.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                active ? "bg-secondary text-secondary-foreground" : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="ml-auto flex items-center gap-2">
        <Button
          variant={present ? "default" : "outline"}
          size="sm"
          onClick={toggle}
          className="gap-1.5"
          aria-pressed={present}
        >
          <Eye className="h-3.5 w-3.5" />
          Present
        </Button>
        <ThemeToggle />
        <span className="px-1 text-sm font-bold tracking-tight text-foreground">
          masai<span className="text-primary">.</span>
        </span>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2 px-2">
              <Avatar>
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <span className="hidden flex-col items-start text-left leading-tight sm:flex">
                <span className="text-sm font-medium">{name}</span>
                <span className="text-xs text-muted-foreground">{role ?? "—"}</span>
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>
              {session?.user?.email ?? "Not signed in"}
              <div className="text-xs font-normal text-muted-foreground">Role: {role ?? "unknown"}</div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => signOut({ callbackUrl: "/login" })}>Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
