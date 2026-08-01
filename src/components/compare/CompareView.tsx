import Image from "next/image";
import type { ComparedUser, GitHubRepo } from "@/types";
import { CompareMetric } from "./CompareMetric";

interface CompareViewProps {
  first: ComparedUser;
  second: ComparedUser;
}

interface UserMetrics {
  accountAge: number;
  averageCommitsPerRepo: number;
  averageStars: number;
  followers: number;
  following: number;
  languages: string;
  publicRepos: number;
  totalForks: number;
  totalStars: number;
}

function topLanguages(repos: GitHubRepo[]): string {
  const counts = new Map<string, number>();

  repos.forEach((repo) => {
    if (repo.language) {
      counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
    }
  });

  const languages = Array.from(counts.entries())
    .sort((first, second) => second[1] - first[1])
    .slice(0, 3)
    .map(([language, count]) => `${language} (${count})`);

  return languages.length > 0 ? languages.join(", ") : "None";
}

function getMetrics(comparedUser: ComparedUser): UserMetrics {
  const { repos, user } = comparedUser;
  const totalStars = repos.reduce((total, repo) => total + repo.stargazers_count, 0);
  const totalForks = repos.reduce((total, repo) => total + repo.forks_count, 0);
  const accountAge = Math.floor(
    (Date.now() - new Date(user.created_at).getTime()) / (365.25 * 24 * 60 * 60 * 1000),
  );

  return {
    accountAge,
    averageCommitsPerRepo: comparedUser.averageCommitsPerRepo,
    averageStars: repos.length > 0 ? totalStars / repos.length : 0,
    followers: user.followers,
    following: user.following,
    languages: topLanguages(repos),
    publicRepos: user.public_repos,
    totalForks,
    totalStars,
  };
}

function UserHeading({ comparedUser }: { comparedUser: ComparedUser }) {
  const { user } = comparedUser;

  return (
    <div className="flex items-center gap-3">
      <Image
        alt={`${user.login}'s avatar`}
        className="h-12 w-12 rounded-full border border-gray-800"
        height={48}
        src={user.avatar_url}
        width={48}
      />
      <div className="min-w-0">
        <p className="truncate font-semibold text-white">{user.name ?? user.login}</p>
        <p className="truncate text-sm text-gray-400">@{user.login}</p>
      </div>
    </div>
  );
}

export function CompareView({ first, second }: CompareViewProps) {
  const firstMetrics = getMetrics(first);
  const secondMetrics = getMetrics(second);
  const metrics = [
    ["public repos", firstMetrics.publicRepos, secondMetrics.publicRepos],
    ["total stars", firstMetrics.totalStars, secondMetrics.totalStars],
    ["total forks", firstMetrics.totalForks, secondMetrics.totalForks],
    ["followers", firstMetrics.followers, secondMetrics.followers],
    ["following", firstMetrics.following, secondMetrics.following],
    ["top languages", firstMetrics.languages, secondMetrics.languages],
    ["account age", firstMetrics.accountAge, secondMetrics.accountAge],
    ["avg stars / repo", firstMetrics.averageStars, secondMetrics.averageStars],
    ["avg commits / repo", firstMetrics.averageCommitsPerRepo, secondMetrics.averageCommitsPerRepo],
  ] as const;

  return (
    <section className="mt-8 overflow-hidden rounded-lg border border-gray-800">
      <div className="grid gap-6 border-b border-gray-800 bg-gray-900 p-5 sm:grid-cols-2">
        <UserHeading comparedUser={first} />
        <div className="sm:text-right">
          <div className="inline-flex text-left">
            <UserHeading comparedUser={second} />
          </div>
        </div>
      </div>
      <div>
        {metrics.map(([label, firstValue, secondValue], index) => {
          const isLanguageMetric = label === "top languages";
          const isDecimalMetric = label.startsWith("avg");
          const displayFirst = typeof firstValue === "number" && isDecimalMetric
            ? firstValue.toFixed(1)
            : firstValue;
          const displaySecond = typeof secondValue === "number" && isDecimalMetric
            ? secondValue.toFixed(1)
            : secondValue;

          return (
            <CompareMetric
              firstScore={isLanguageMetric ? undefined : Number(firstValue)}
              firstValue={label === "account age" ? `${displayFirst} years` : displayFirst}
              index={index}
              key={label}
              label={label === "avg commits / repo" ? <>{label} <span className="normal-case">(approx)</span></> : label}
              secondScore={isLanguageMetric ? undefined : Number(secondValue)}
              secondValue={label === "account age" ? `${displaySecond} years` : displaySecond}
            />
          );
        })}
      </div>
    </section>
  );
}
