"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const [username, setUsername] = useState("");
  const router = useRouter();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedUsername = username.trim();
    if (normalizedUsername) {
      router.push(`/user/${encodeURIComponent(normalizedUsername)}`);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-950 px-6 text-white">
      <form
        className="w-full max-w-md space-y-5"
        onSubmit={handleSubmit}
      >
        <h1 className="text-center text-3xl font-semibold tracking-tight">
          github explorer
        </h1>
        <input
          aria-label="GitHub username"
          className="w-full rounded-lg border border-gray-800 bg-gray-900 px-4 py-3 text-white outline-none placeholder:text-gray-500 focus:border-gray-600"
          onChange={(event) => setUsername(event.target.value)}
          placeholder="enter a github username"
          type="text"
          value={username}
        />
        <button
          className="w-full rounded-lg bg-white px-4 py-3 font-medium text-gray-950 transition hover:bg-gray-200"
          type="submit"
        >
          search
        </button>
      </form>
    </main>
  );
}
