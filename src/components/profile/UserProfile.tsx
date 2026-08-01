import Image from "next/image";
import type { GitHubUser } from "@/types";

interface UserProfileProps {
  user: GitHubUser;
}

export function UserProfile({ user }: UserProfileProps) {
  return (
    <section className="border-b border-gray-800 pb-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <Image
          alt={`${user.login}'s avatar`}
          className="h-24 w-24 rounded-full border border-gray-800"
          height={96}
          src={user.avatar_url}
          width={96}
        />
        <div className="min-w-0">
          <h1 className="truncate text-3xl font-semibold text-white">
            {user.name ?? user.login}
          </h1>
          <a
            className="text-lg text-gray-400 transition hover:text-white"
            href={user.html_url}
            rel="noreferrer"
            target="_blank"
          >
            @{user.login}
          </a>
          {user.bio && <p className="mt-3 max-w-2xl text-gray-300">{user.bio}</p>}
          {(user.location || user.company) && (
            <p className="mt-3 text-sm text-gray-400">
              {[user.location, user.company].filter(Boolean).join(" · ")}
            </p>
          )}
        </div>
      </div>
      <p className="mt-6 text-sm text-gray-300">
        {user.public_repos} repos <span className="px-1 text-gray-600">·</span>
        {user.followers} followers <span className="px-1 text-gray-600">·</span>
        {user.following} following
      </p>
    </section>
  );
}
