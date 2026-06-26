"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useState } from "react";
import { Menu, X, LayoutDashboard, LogOut } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { SearchBar } from "@/components/search-bar";

type Category = { id: string; name: string; slug: string };

export function Navbar({ categories }: { categories: Category[] }) {
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <span className="rounded bg-accent px-2 py-1 text-lg font-black tracking-tight text-white">
              NW
            </span>
            <span className="hidden text-xl font-bold tracking-tight sm:inline">
              NewsWire
            </span>
          </Link>

          <nav className="hidden items-center gap-5 text-sm font-medium lg:flex">
            <Link href="/" className="hover:text-accent">
              Home
            </Link>
            {categories.slice(0, 5).map((c) => (
              <Link
                key={c.id}
                href={`/category/${c.slug}`}
                className="hover:text-accent"
              >
                {c.name}
              </Link>
            ))}
            <Link href="/about" className="hover:text-accent">
              About
            </Link>
            <Link href="/contact" className="hover:text-accent">
              Contact
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden md:block w-56">
              <SearchBar />
            </div>
            <ThemeToggle />

            {isAdmin && (
              <Link
                href="/admin"
                className="hidden items-center gap-1 rounded-md border border-border px-3 py-2 text-sm font-medium hover:bg-foreground/5 sm:flex"
              >
                <LayoutDashboard className="h-4 w-4" /> Admin
              </Link>
            )}

            {session ? (
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="hidden items-center gap-1 rounded-md px-3 py-2 text-sm font-medium hover:bg-foreground/5 sm:flex"
              >
                <LogOut className="h-4 w-4" /> Logout
              </button>
            ) : (
              <Link
                href="/login"
                className="hidden rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90 sm:block"
              >
                Login
              </Link>
            )}

            <button
              aria-label="Toggle menu"
              onClick={() => setOpen((o) => !o)}
              className="flex h-9 w-9 items-center justify-center rounded-md border border-border lg:hidden"
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="border-t border-border bg-background lg:hidden">
          <div className="mx-auto max-w-7xl space-y-3 px-4 py-4">
            <SearchBar className="md:hidden" />
            <div className="flex flex-col gap-2 text-sm font-medium">
              <Link href="/" onClick={() => setOpen(false)} className="py-1">
                Home
              </Link>
              {categories.map((c) => (
                <Link
                  key={c.id}
                  href={`/category/${c.slug}`}
                  onClick={() => setOpen(false)}
                  className="py-1"
                >
                  {c.name}
                </Link>
              ))}
              <Link href="/about" onClick={() => setOpen(false)} className="py-1">
                About
              </Link>
              <Link
                href="/contact"
                onClick={() => setOpen(false)}
                className="py-1"
              >
                Contact
              </Link>
              {isAdmin && (
                <Link
                  href="/admin"
                  onClick={() => setOpen(false)}
                  className="py-1"
                >
                  Admin Dashboard
                </Link>
              )}
              {session ? (
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="py-1 text-left"
                >
                  Logout
                </button>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="py-1"
                >
                  Login
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
