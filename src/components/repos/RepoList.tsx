import type { GitHubRepo } from "@/types";
import { RepoCard } from "./RepoCard";

interface RepoListProps {
  repos: GitHubRepo[];
}

export function RepoList({ repos }: RepoListProps) {
  if (repos.length === 0) {
    return <p className="py-8 text-gray-400">No public repositories found.</p>;
  }

  return (
    <section className="space-y-3" aria-label="Repositories">
      {repos.map((repo) => (
        <RepoCard key={repo.id} repo={repo} />
      ))}
    </section>
  );
}
