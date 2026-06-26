"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Pencil, Trash2, Eye, EyeOff, Loader2 } from "lucide-react";
import { deleteNews, toggleNewsPublished } from "@/lib/actions/news";

type Props = {
  id: string;
  title: string;
  published: boolean;
};

export function NewsRowActions({ id, title, published }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);

  function onToggle() {
    startTransition(async () => {
      await toggleNewsPublished(id);
      router.refresh();
    });
  }

  function onDelete() {
    startTransition(async () => {
      const res = await deleteNews(id);
      if (!res.success) {
        alert(res.error ?? "Failed to delete");
      }
      setConfirming(false);
      router.refresh();
    });
  }

  return (
    <div className="flex items-center justify-end gap-1">
      <button
        type="button"
        onClick={onToggle}
        disabled={isPending}
        title={published ? "Unpublish" : "Publish"}
        className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-foreground/10 disabled:opacity-50"
      >
        {published ? (
          <Eye className="h-4 w-4" />
        ) : (
          <EyeOff className="h-4 w-4 text-muted" />
        )}
      </button>
      <Link
        href={`/admin/news/${id}/edit`}
        title="Edit"
        className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-foreground/10"
      >
        <Pencil className="h-4 w-4" />
      </Link>
      {confirming ? (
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
          title={`Delete ${title}`}
          className="flex h-8 w-8 items-center justify-center rounded-md text-red-500 hover:bg-red-500/10"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
