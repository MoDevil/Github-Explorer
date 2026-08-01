"use client";

import { useState } from "react";
import { CompareForm } from "@/components/compare/CompareForm";
import { CompareView } from "@/components/compare/CompareView";
import type { ComparisonResult } from "@/types";

export default function ComparePage() {
  const [firstUsername, setFirstUsername] = useState("");
  const [secondUsername, setSecondUsername] = useState("");
  const [comparison, setComparison] = useState<ComparisonResult | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function compareUsers() {
    const first = firstUsername.trim();
    const second = secondUsername.trim();

    if (!first || !second) {
      return;
    }

    setIsLoading(true);
    setError("");
    setComparison(null);

    try {
      const response = await fetch(
        `/api/compare?first=${encodeURIComponent(first)}&second=${encodeURIComponent(second)}`,
      );
      const result = (await response.json()) as ComparisonResult | { error: string };

      if (!response.ok || "error" in result) {
        throw new Error("error" in result ? result.error : "Unable to compare users.");
      }

      setComparison(result);
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : "Unable to compare users.";
      setError(
        message === "user not found"
          ? "One of those GitHub users could not be found. Check both usernames and try again."
          : message,
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-950 px-6 py-10 text-white sm:px-10">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-semibold tracking-tight">compare users</h1>
        <p className="mt-2 text-gray-400">Compare public GitHub profiles and repository activity.</p>
        <div className="mt-8">
          <CompareForm
            firstUsername={firstUsername}
            isLoading={isLoading}
            onFirstUsernameChange={setFirstUsername}
            onSecondUsernameChange={setSecondUsername}
            onSubmit={compareUsers}
            secondUsername={secondUsername}
          />
        </div>
        {error && (
          <p className="mt-5 rounded-lg border border-red-900/70 bg-red-950/40 px-4 py-3 text-sm text-red-300">
            {error}
          </p>
        )}
        {comparison && <CompareView first={comparison.first} second={comparison.second} />}
      </div>
    </main>
  );
}
