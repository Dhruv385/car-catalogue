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
      <nav className="mx-auto grid max-w-7xl grid-cols-[1fr_auto] items-center gap-x-5 gap-y-3 px-4 py-4 sm:grid-cols-[1fr_auto_1fr]">
        <Link href="/" className="text-lg font-semibold sm:justify-self-start">
          Mini Car Catalogue
        </Link>
        {!isAuthPage && (
          <>
            <ul className="col-span-2 row-start-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm font-medium sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:gap-5">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={pathname === link.href ? "page" : undefined}
                    className={`transition-colors ${pathname === link.href ? "text-gray-950 dark:text-white" : "text-gray-600 hover:text-black dark:text-gray-400 dark:hover:text-white"}`}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="col-start-2 row-start-1 flex items-center justify-self-end gap-3 sm:col-start-3">
              <ThemeToggle />
              <UserMenu user={user} />
            </div>
          </>
        )}
      </nav>
    </header>
  );
}
