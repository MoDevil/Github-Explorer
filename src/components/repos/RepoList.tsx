"use client";

import { useState } from "react";
import { RepoChat } from "@/components/chat/RepoChat";
import type { GitHubRepo } from "@/types";
import { RepoCard } from "./RepoCard";

interface RepoListProps {
  owner: string;
  repos: GitHubRepo[];
}

export function RepoList({ owner, repos }: RepoListProps) {
  const [openRepoName, setOpenRepoName] = useState<string | null>(null);

  if (repos.length === 0) {
    return <p className="py-8 text-gray-400">No public repositories found.</p>;
  }

  return (
    <section className="space-y-3" aria-label="Repositories">
      {repos.map((repo) => (
        <div key={repo.id}>
          <RepoCard
            isChatOpen={openRepoName === repo.name}
            onChatToggle={() =>
              setOpenRepoName((currentRepoName) =>
                currentRepoName === repo.name ? null : repo.name,
              )
            }
            repo={repo}
          />
          {openRepoName === repo.name && (
            <RepoChat owner={owner} repoName={repo.name} />
          )}
        </div>
      ))}
    </section>
  );
}
