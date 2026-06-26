"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Trash2, Loader2 } from "lucide-react";
import type { Role } from "@prisma/client";
import { updateUserRole, deleteUser } from "@/lib/actions/users";

type Props = {
  id: string;
  role: Role;
  isSelf: boolean;
};

export function UserRowActions({ id, role, isSelf }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function onRoleChange(newRole: Role) {
    setError(null);
    startTransition(async () => {
      const res = await updateUserRole(id, newRole);
      if (!res.success) setError(res.error ?? "Failed");
      router.refresh();
    });
  }

  function onDelete() {
    setError(null);
    startTransition(async () => {
      const res = await deleteUser(id);
      if (!res.success) setError(res.error ?? "Failed");
      setConfirming(false);
      router.refresh();
    });
  }

  return (
    <div className="flex items-center justify-end gap-2">
      {error && <span className="text-xs text-red-500">{error}</span>}
      <select
        value={role}
        disabled={isSelf || isPending}
        onChange={(e) => onRoleChange(e.target.value as Role)}
        className="rounded-md border border-border bg-background px-2 py-1 text-xs outline-none focus:border-accent disabled:opacity-50"
      >
        <option value="USER">USER</option>
        <option value="ADMIN">ADMIN</option>
      </select>

      {!isSelf &&
        (confirming ? (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onDelete}
              disabled={isPending}
              className="rounded-md bg-red-500 px-2 py-1 text-xs font-medium text-white hover:bg-red-600 disabled:opacity-50"
            >
              {isPending ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                "Confirm"
              )}
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="rounded-md px-2 py-1 text-xs hover:bg-foreground/10"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="flex h-8 w-8 items-center justify-center rounded-md text-red-500 hover:bg-red-500/10"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        ))}
    </div>
  );
}
