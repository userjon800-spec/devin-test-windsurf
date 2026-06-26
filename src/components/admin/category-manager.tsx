"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Plus, Pencil, Trash2, Check, X, Loader2 } from "lucide-react";
import {
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/lib/actions/categories";

type Category = {
  id: string;
  name: string;
  slug: string;
  count: number;
};

export function CategoryManager({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [newName, setNewName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  function refresh() {
    router.refresh();
  }

  function handleCreate() {
    setError(null);
    if (!newName.trim()) return;
    startTransition(async () => {
      const res = await createCategory({ name: newName.trim() });
      if (!res.success) {
        setError(res.error ?? "Failed to create category");
        return;
      }
      setNewName("");
      refresh();
    });
  }

  function handleUpdate(id: string) {
    setError(null);
    if (!editName.trim()) return;
    startTransition(async () => {
      const res = await updateCategory(id, { name: editName.trim() });
      if (!res.success) {
        setError(res.error ?? "Failed to update category");
        return;
      }
      setEditingId(null);
      refresh();
    });
  }

  function handleDelete(id: string) {
    setError(null);
    startTransition(async () => {
      const res = await deleteCategory(id);
      if (!res.success) {
        setError(res.error ?? "Failed to delete category");
        return;
      }
      refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-border bg-card p-4">
        <h2 className="mb-3 font-semibold">Add Category</h2>
        <div className="flex gap-2">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            placeholder="Category name"
            className="flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
          />
          <button
            type="button"
            onClick={handleCreate}
            disabled={isPending || !newName.trim()}
            className="flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            Add
          </button>
        </div>
        {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        {categories.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted">
            No categories yet. Add one above.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-foreground/5 text-left text-xs uppercase text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Slug</th>
                <th className="px-4 py-3 font-medium">Articles</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {categories.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3">
                    {editingId === c.id ? (
                      <input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        onKeyDown={(e) =>
                          e.key === "Enter" && handleUpdate(c.id)
                        }
                        autoFocus
                        className="w-full rounded-md border border-border bg-background px-2 py-1 outline-none focus:border-accent"
                      />
                    ) : (
                      <span className="font-medium">{c.name}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-muted">
                    {c.slug}
                  </td>
                  <td className="px-4 py-3 text-muted">{c.count}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      {editingId === c.id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleUpdate(c.id)}
                            disabled={isPending}
                            className="flex h-8 w-8 items-center justify-center rounded-md text-green-600 hover:bg-green-500/10"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-foreground/10"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(c.id);
                              setEditName(c.name);
                            }}
                            className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-foreground/10"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(c.id)}
                            disabled={isPending}
                            className="flex h-8 w-8 items-center justify-center rounded-md text-red-500 hover:bg-red-500/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
