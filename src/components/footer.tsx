import Link from "next/link";

type Category = { id: string; name: string; slug: string };

export function Footer({ categories }: { categories: Category[] }) {
  return (
    <footer className="mt-16 border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-accent px-2 py-1 text-lg font-black text-white">
                NW
              </span>
              <span className="text-xl font-bold">NewsWire</span>
            </div>
            <p className="mt-3 text-sm text-muted">
              Independent journalism, breaking news, and in-depth analysis from
              around the world.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide">
              Categories
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              {categories.slice(0, 6).map((c) => (
                <li key={c.id}>
                  <Link href={`/category/${c.slug}`} className="hover:text-accent">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide">
              Company
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li>
                <Link href="/about" className="hover:text-accent">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-accent">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/search" className="hover:text-accent">
                  Search
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide">
              Account
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li>
                <Link href="/login" className="hover:text-accent">
                  Login
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-accent">
                  Register
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-border pt-6 text-center text-sm text-muted">
          © {new Date().getFullYear()} NewsWire. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
