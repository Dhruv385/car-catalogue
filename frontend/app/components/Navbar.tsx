"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { links } from "@/lib/constants";
import ThemeToggle from "@/app/components/ThemeToggle";
import UserMenu from "@/app/components/UserMenu";
import type { CurrentUser } from "@/lib/auth";

export default function Navbar({ user }: { user: CurrentUser | null }) {
  const pathname = usePathname();
  const isAuthPage = pathname === "/login" || pathname === "/signup";

  return (
    <header className="border-b border-gray-200 dark:border-gray-800">
      <nav className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
        <Link href="/" className="text-lg font-semibold">
          Mini Car Catalogue
        </Link>
        {!isAuthPage && (
          <div className="flex flex-wrap items-center gap-4">
            <ul className="flex flex-wrap items-center gap-4 text-sm font-medium">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-gray-600 hover:text-black dark:text-gray-400 dark:hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <ThemeToggle />
            <UserMenu user={user} />
          </div>
        )}
      </nav>
    </header>
  );
}
