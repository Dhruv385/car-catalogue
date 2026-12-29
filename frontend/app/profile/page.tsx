"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiFetch } from "@/lib/apiFetch";

interface User {
  id: string;
  name: string;
  email: string;
}

export default function ProfilePage() {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  // Fetch current user profile
  useEffect(() => {
    async function getProfile() {
      try {
        const response = await apiFetch("/api/auth/me");

        if (!response.ok) {
          router.replace("/login");
          return;
        }

        const data = await response.json();

        setUser(data.user);
        setName(data.user.name || "");
        setEmail(data.user.email || "");
      } catch {
        setMessage("Unable to load profile");
      } finally {
        setLoading(false);
      }
    }

    getProfile();
  }, [router]);

  // Update profile
  async function handleUpdate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSaving(true);
    setMessage("");

    try {
      const response = await apiFetch("/api/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(
          Array.isArray(data.message) ? data.message.join(", ") : data.message || "Update failed"
        );
        return;
      }

      setUser(data.user);
      setMessage("Profile updated successfully!");
    } catch {
      setMessage("Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p>Loading profile...</p>;
  }

  if (!user) {
    return <p>Unable to load profile.</p>;
  }

  return (
    <div className="max-w-md mx-auto mt-20 p-6 border rounded-xl">
      <h1 className="text-2xl font-bold mb-6">
        My Profile
      </h1>

      <form onSubmit={handleUpdate} className="space-y-4">

        <input
          className="w-full border p-3 rounded"
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          className="w-full border p-3 rounded"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        {message && (
          <p className="text-sm text-gray-600">{message}</p>
        )}

        <button
          disabled={saving}
          className="w-full bg-black text-white p-3 rounded disabled:opacity-50"
        >
          {saving ? "Saving..." : "Update Profile"}
        </button>

      </form>

      <p className="mt-4 text-sm text-gray-600">
        <Link href="/" className="underline">
          Back to home
        </Link>
      </p>
    </div>
  );
}
