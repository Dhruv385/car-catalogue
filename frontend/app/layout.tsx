import type { Metadata } from "next";
import { cookies } from "next/headers";
import Navbar from "@/app/components/Navbar";
import { getCurrentUser } from "@/lib/auth";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mini Car Catalogue",
  description: "A small Next.js app for browsing and saving cars.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const cookieStore = await cookies();
  const isDark = cookieStore.get("theme")?.value === "dark";
  const user = await getCurrentUser();

  return (
    <html lang="en" className={isDark ? "dark" : undefined}>
      <body className="flex min-h-screen flex-col bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100">
        <Navbar user={user} />
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
