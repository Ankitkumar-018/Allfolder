"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/ConfirmationDialog";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { useRole } from "@/hooks/useRole";
import { api } from "@/services/api";
import { ROLE_ORDER, type Batch, type Role, type User } from "@/types";

const ROLE_BADGE_CLASS: Record<Role, string> = {
  "L1 Coordinator": "bg-sky-500/15 text-sky-600 dark:text-sky-400 border-transparent",
  "L2 Coordinator": "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-transparent",
  "Learning Experience": "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-transparent",
  "Curriculum Admin": "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-transparent",
  Superadmin: "bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-400 border-transparent",
};

const BATCH_SCOPED_ROLES: Role[] = ["L1 Coordinator", "L2 Coordinator"];

export default function UsersPage() {
  const router = useRouter();
  const { isAdmin } = useRole();
  const { data: authSession } = useSession();
  const token = authSession?.backendToken;

  const [viewingAs, setViewingAs] = useState<"Curriculum Admin" | "Superadmin">("Curriculum Admin");
  const [users, setUsers] = useState<User[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);

  const [reassignTarget, setReassignTarget] = useState<User | null>(null);
  const [reassignSelection, setReassignSelection] = useState<Set<number>>(new Set());
  const [statusTarget, setStatusTarget] = useState<User | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({ name: "", email: "", role: "L1 Coordinator" as Role, password: "" });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!isAdmin) return;
    if (!token) return;
    setLoading(true);
    Promise.all([api.getUsers(token), api.getBatches()])
      .then(([u, b]) => {
        setUsers(u);
        setBatches(b);
      })
      .catch(() => toast.error("Failed to load users."))
      .finally(() => setLoading(false));
  }, [isAdmin, token]);

  if (!isAdmin) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold">User Management</h1>
        <p className="text-sm text-muted-foreground">You don&apos;t have permission to view this page.</p>
        <Button variant="outline" onClick={() => router.push("/batches")}>
          Back to Batches
        </Button>
      </div>
    );
  }

  async function handleCreateUser() {
    if (!token) return;
    if (!createForm.name.trim() || !createForm.email.trim() || createForm.password.length < 8) {
      toast.error("Name, email, and a password of at least 8 characters are required.");
      return;
    }
    setCreating(true);
    try {
      const created = await api.createUser(createForm, token);
      setUsers((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
      toast.success(`${created.name} created as ${created.role}.`);
      setCreateOpen(false);
      setCreateForm({ name: "", email: "", role: "L1 Coordinator", password: "" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create user.");
    } finally {
      setCreating(false);
    }
  }

  async function handleRoleChange(user: User, role: Role) {
    if (!token) return;
    try {
      const updated = await api.updateUserRole(user.id, role, token);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? updated : u)));
      toast.success(`${user.name}'s role changed to ${role}.`);
    } catch {
      toast.error("Failed to change role.");
    }
  }

  function openReassign(user: User) {
    setReassignTarget(user);
    setReassignSelection(new Set(user.assignedBatches.map((b) => b.id)));
  }

  async function saveReassign() {
    if (!reassignTarget || !token) return;
    try {
      const updated = await api.updateUserBatches(reassignTarget.id, Array.from(reassignSelection), token);
      setUsers((prev) => prev.map((u) => (u.id === reassignTarget.id ? updated : u)));
      toast.success(`Updated batch assignments for ${reassignTarget.name}.`);
      setReassignTarget(null);
    } catch {
      toast.error("Failed to reassign batches.");
    }
  }

  async function toggleStatus(user: User) {
    if (!token) return;
    try {
      const updated = await api.updateUserStatus(user.id, !user.isActive, token);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? updated : u)));
      toast.success(`${user.name} ${updated.isActive ? "reactivated" : "deactivated"}.`);
    } catch {
      toast.error("Failed to update user status.");
    } finally {
      setStatusTarget(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">User Management</h1>
          <p className="text-sm text-muted-foreground">Create accounts, and manage roles, batch assignments, and account status (RBAC).</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 rounded-full border bg-secondary/40 p-1">
            {(["Curriculum Admin", "Superadmin"] as const).map((r) => (
              <button
                key={r}
                onClick={() => setViewingAs(r)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                  viewingAs === r ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground"
                )}
              >
                Viewing as {r}
              </button>
            ))}
          </div>
          <Button onClick={() => setCreateOpen(true)}>Create user</Button>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading users…</p>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Assigned batches</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id} className={cn(!user.isActive && "opacity-60")}>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell className="text-muted-foreground">{user.email}</TableCell>
                  <TableCell>
                    <Badge className={ROLE_BADGE_CLASS[user.role]}>{user.role}</Badge>
                    {!user.isActive && (
                      <Badge variant="secondary" className="ml-1.5">
                        Inactive
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {BATCH_SCOPED_ROLES.includes(user.role) ? (
                        user.assignedBatches.length > 0 ? (
                          user.assignedBatches.map((b) => (
                            <Badge key={b.id} variant="outline" className="font-normal">
                              {b.name}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-xs text-muted-foreground">No batches assigned</span>
                        )
                      ) : (
                        <Badge variant="secondary" className="font-normal text-muted-foreground">
                          All batches
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="outline" size="sm">
                            Change role
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {ROLE_ORDER.map((role) => (
                            <DropdownMenuItem
                              key={role}
                              disabled={role === user.role}
                              onClick={() => handleRoleChange(user, role)}
                            >
                              {role}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                      <Button variant="outline" size="sm" onClick={() => openReassign(user)}>
                        Reassign
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setStatusTarget(user)}
                      >
                        {user.isActive ? "Deactivate" : "Reactivate"}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {users.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                    No users found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={reassignTarget !== null} onOpenChange={(open) => !open && setReassignTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reassign batches — {reassignTarget?.name}</DialogTitle>
          </DialogHeader>
          <div className="max-h-80 space-y-2 overflow-y-auto py-2">
            {batches.map((batch) => {
              const checked = reassignSelection.has(batch.id);
              return (
                <label key={batch.id} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 hover:bg-secondary/50">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => {
                      const value = e.target.checked;
                      setReassignSelection((prev) => {
                        const next = new Set(prev);
                        if (value) next.add(batch.id);
                        else next.delete(batch.id);
                        return next;
                      });
                    }}
                    className="h-4 w-4 rounded border-input accent-primary"
                  />
                  <span className="text-sm">{batch.name}</span>
                </label>
              );
            })}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReassignTarget(null)}>
              Cancel
            </Button>
            <Button onClick={saveReassign}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create user</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="new-name">Name</Label>
              <Input
                id="new-name"
                value={createForm.name}
                onChange={(e) => setCreateForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-email">Work email</Label>
              <Input
                id="new-email"
                type="email"
                value={createForm.email}
                onChange={(e) => setCreateForm((f) => ({ ...f, email: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Role</Label>
              <Select
                value={createForm.role}
                onValueChange={(value) => setCreateForm((f) => ({ ...f, role: value as Role }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLE_ORDER.map((role) => (
                    <SelectItem key={role} value={role}>
                      {role}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-password">Temporary password</Label>
              <Input
                id="new-password"
                type="password"
                value={createForm.password}
                onChange={(e) => setCreateForm((f) => ({ ...f, password: e.target.value }))}
              />
              <p className="text-xs text-muted-foreground">At least 8 characters. Share it with the user directly — there&apos;s no invite email.</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateUser} disabled={creating}>
              {creating ? "Creating..." : "Create user"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmationDialog
        open={statusTarget !== null}
        onOpenChange={(open) => !open && setStatusTarget(null)}
        title={statusTarget?.isActive ? "Deactivate user" : "Reactivate user"}
        description={
          statusTarget?.isActive
            ? `${statusTarget?.name} will lose access to the platform. This can be reversed later.`
            : `${statusTarget?.name} will regain access to the platform.`
        }
        confirmLabel={statusTarget?.isActive ? "Deactivate" : "Reactivate"}
        destructive={statusTarget?.isActive}
        onConfirm={() => statusTarget && toggleStatus(statusTarget)}
      />
    </div>
  );
}
