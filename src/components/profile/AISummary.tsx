"use client";

import { useState } from "react";
import type { GitHubRepo, GitHubUser } from "@/types";

interface AISummaryProps {
  repos: GitHubRepo[];
  user: GitHubUser;
}

function topLanguages(repos: GitHubRepo[]): string {
  const counts = new Map<string, number>();

  repos.forEach((repo) => {
    if (repo.language) {
      counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
    }
  });

  return Array.from(counts.entries())
    .sort((first, second) => second[1] - first[1])
    .slice(0, 3)
    .map(([language, count]) => `${language} (${count})`)
    .join(", ") || "No primary languages listed";
}

function buildPrompt(user: GitHubUser, repos: GitHubRepo[]): string {
  const totalStars = repos.reduce((total, repo) => total + repo.stargazers_count, 0);
  const totalForks = repos.reduce((total, repo) => total + repo.forks_count, 0);
  const accountAge = Math.floor(
    (Date.now() - new Date(user.created_at).getTime()) / (365.25 * 24 * 60 * 60 * 1000),
  );
  const topRepos = [...repos]
    .sort((first, second) => second.stargazers_count - first.stargazers_count)
    .slice(0, 5)
    .map(
      (repo) =>
        `- ${repo.name}: ${repo.description ?? "No description"}. ${repo.stargazers_count} stars. ${repo.language ?? "No language listed"}.`,
    )
    .join("\n");

  return `Analyze this GitHub profile and give a short summary of what this developer works on, their strengths, and what kind of projects they focus on. Keep it under 150 words.\n\nName: ${user.name ?? user.login}\nBio: ${user.bio ?? "No bio"}\nLocation: ${user.location ?? "No location"}\nAccount age: ${accountAge} years\nTotal stars: ${totalStars}\nTotal forks: ${totalForks}\nTop languages: ${topLanguages(repos)}\nTop 5 repositories:\n${topRepos || "No public repositories"}`;
}

export function AISummary({ repos, user }: AISummaryProps) {
  const [summary, setSummary] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function summarizeProfile() {
    setError("");
    setSummary("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/ai", {
        body: JSON.stringify({
          prompt: buildPrompt(user, repos),
          type: "summary",
        }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });

      if (!response.ok || !response.body) {
        throw new Error("Unable to generate a summary right now.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }

        const chunk = decoder.decode(value, { stream: true });
        setSummary((currentSummary) => currentSummary + chunk);
      }

      const finalChunk = decoder.decode();
      if (finalChunk) {
        setSummary((currentSummary) => currentSummary + finalChunk);
      }
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to generate a summary right now.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="mt-8">
      <button
        className="rounded-lg border border-gray-700 bg-gray-900 px-4 py-2 text-sm font-medium text-white transition hover:border-gray-500 hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
        disabled={isLoading}
        onClick={summarizeProfile}
        type="button"
      >
        summarize profile
      </button>
      {isLoading && !summary && (
        <span className="ml-3 inline-flex items-center gap-2 text-sm text-gray-400">
          <span className="h-3 w-3 animate-spin rounded-full border-2 border-gray-600 border-t-white" />
          generating summary
        </span>
      )}
      {error && <p className="mt-4 text-sm text-red-300">{error}</p>}
      {summary && (
        <article className="mt-4 rounded-lg border border-gray-800 bg-gray-900 p-5 text-sm leading-6 text-gray-300">
          <h2 className="mb-2 font-semibold text-white">AI profile summary</h2>
          <p>{summary}</p>
        </article>
      )}
    </section>
  );
}
