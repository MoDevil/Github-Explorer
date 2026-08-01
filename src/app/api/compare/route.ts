import { NextRequest, NextResponse } from "next/server";
import {
  getRepoCommits,
  getUser,
  getUserRepos,
} from "@/lib/github/client";
import type { ComparedUser } from "@/types";

async function getComparedUser(username: string): Promise<ComparedUser> {
  const [user, repos] = await Promise.all([getUser(username), getUserRepos(username)]);
  const topRepos = [...repos]
    .sort((first, second) => second.stargazers_count - first.stargazers_count)
    .slice(0, 3);

  const commitLists = await Promise.all(
    topRepos.map(async (repo) => {
      try {
        return await getRepoCommits(user.login, repo.name, 100);
      } catch {
        return null;
      }
    }),
  );
  const accessibleCommitLists = commitLists.filter(
    (commits): commits is NonNullable<typeof commits> => commits !== null,
  );
  const totalCommits = accessibleCommitLists.reduce(
    (total, commits) => total + commits.length,
    0,
  );

  return {
    user,
    repos,
    averageCommitsPerRepo:
      accessibleCommitLists.length > 0
        ? totalCommits / accessibleCommitLists.length
        : 0,
  };
}

export async function GET(request: NextRequest) {
  const first = request.nextUrl.searchParams.get("first")?.trim();
  const second = request.nextUrl.searchParams.get("second")?.trim();

  if (!first || !second) {
    return NextResponse.json({ error: "Enter two GitHub usernames." }, { status: 400 });
  }

  try {
    const [firstUser, secondUser] = await Promise.all([
      getComparedUser(first),
      getComparedUser(second),
    ]);

    return NextResponse.json({ first: firstUser, second: secondUser });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to compare users.";
    const status = message === "user not found" ? 404 : 500;

    return NextResponse.json({ error: message }, { status });
  }
}
