import type { GitHubRepo } from "@/types";

interface RepoCardProps {
  isChatOpen: boolean;
  isNotesOpen: boolean;
  onChatToggle: () => void;
  onNotesToggle: () => void;
  repo: GitHubRepo;
}

const languageColors: Record<string, string> = {
  JavaScript: "bg-yellow-400",
  TypeScript: "bg-blue-400",
  Python: "bg-green-400",
};

function formatUpdatedDate(date: string): string {
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export function RepoCard({
  isChatOpen,
  isNotesOpen,
  onChatToggle,
  onNotesToggle,
  repo,
}: RepoCardProps) {
  const languageColor = repo.language
    ? languageColors[repo.language] ?? "bg-gray-500"
    : "bg-gray-500";

  return (
    <article className="rounded-lg border border-gray-800 bg-gray-900 p-5 transition hover:border-gray-600 hover:bg-gray-900/70">
      <div className="flex items-start justify-between gap-4">
        <a
          className="min-w-0 truncate font-semibold text-blue-400 hover:underline"
          href={repo.html_url}
          rel="noreferrer"
          target="_blank"
        >
          {repo.name}
        </a>
        <span className="shrink-0 text-xs text-gray-500">
          updated {formatUpdatedDate(repo.updated_at)}
        </span>
      </div>
      {repo.description && (
        <p className="mt-3 line-clamp-2 text-sm leading-6 text-gray-400">
          {repo.description}
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-400">
        {repo.language && (
          <span className="flex items-center gap-2">
            <span className={`h-2.5 w-2.5 rounded-full ${languageColor}`} />
            {repo.language}
          </span>
        )}
        <span>★ {repo.stargazers_count}</span>
        <span>forks {repo.forks_count}</span>
        <button
          className="text-blue-400 transition hover:text-blue-300"
          onClick={onChatToggle}
          type="button"
        >
          {isChatOpen ? "close chat" : "chat"}
        </button>
        <button
          className="text-gray-400 transition hover:text-gray-200"
          onClick={onNotesToggle}
          type="button"
        >
          {isNotesOpen ? "close notes" : "notes"}
        </button>
      </div>
    </article>
  );
}
