"use client";

import { useState } from "react";
import { RepoChat } from "@/components/chat/RepoChat";
import { NoteEditor } from "@/components/notes/NoteEditor";
import type { GitHubRepo } from "@/types";
import { RepoCard } from "./RepoCard";

interface RepoListProps {
  owner: string;
  repos: GitHubRepo[];
}

export function RepoList({ owner, repos }: RepoListProps) {
  const [openChatName, setOpenChatName] = useState<string | null>(null);
  const [openNotesName, setOpenNotesName] = useState<string | null>(null);

  if (repos.length === 0) {
    return <p className="py-8 text-gray-400">No public repositories found.</p>;
  }

  return (
    <section className="space-y-3" aria-label="Repositories">
      {repos.map((repo) => (
        <div key={repo.id}>
          <RepoCard
            isChatOpen={openChatName === repo.name}
            isNotesOpen={openNotesName === repo.name}
            onChatToggle={() =>
              setOpenChatName((current) =>
                current === repo.name ? null : repo.name,
              )
            }
            onNotesToggle={() =>
              setOpenNotesName((current) =>
                current === repo.name ? null : repo.name,
              )
            }
            repo={repo}
          />
          {openChatName === repo.name && (
            <RepoChat owner={owner} repoName={repo.name} />
          )}
          {openNotesName === repo.name && (
            <NoteEditor
              noteKey={`repo_${owner}_${repo.name}`}
              label={`notes for ${repo.name}`}
            />
          )}
        </div>
      ))}
    </section>
  );
}
