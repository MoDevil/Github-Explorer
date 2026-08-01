import type {
  GitHubCommit,
  GitHubRepo,
  GitHubTreeItem,
  GitHubUser,
} from "@/types";

const githubBaseUrl = "https://api.github.com";

function getHeaders(): HeadersInit {
  const token = process.env.GITHUB_TOKEN;

  return {
    Accept: "application/vnd.github+json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function githubFetch(path: string): Promise<Response> {
  const response = await fetch(`${githubBaseUrl}${path}`, {
    headers: getHeaders(),
    next: { revalidate: 60 },
  });

  if (response.status === 403) {
    throw new Error("github rate limit hit, try again in a minute");
  }

  if (response.status === 404) {
    throw new Error("user not found");
  }

  if (!response.ok) {
    throw new Error("github request failed");
  }

  return response;
}

export async function getUser(username: string): Promise<GitHubUser> {
  const response = await githubFetch(`/users/${encodeURIComponent(username)}`);
  return response.json() as Promise<GitHubUser>;
}

export async function getUserRepos(username: string): Promise<GitHubRepo[]> {
  const response = await githubFetch(
    `/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`,
  );
  return response.json() as Promise<GitHubRepo[]>;
}

export async function getRepoReadme(
  owner: string,
  repo: string,
): Promise<string | null> {
  try {
    const response = await githubFetch(
      `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/readme`,
    );
    const readme = (await response.json()) as { content: string };

    return Buffer.from(readme.content.replace(/\n/g, ""), "base64").toString("utf8");
  } catch (error) {
    if (error instanceof Error && error.message === "user not found") {
      return null;
    }

    throw error;
  }
}

export async function getRepoTree(
  owner: string,
  repo: string,
): Promise<string[]> {
  const response = await githubFetch(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/git/trees/HEAD?recursive=1`,
  );
  const result = (await response.json()) as { tree: GitHubTreeItem[] };

  return result.tree
    .filter((item) => item.type === "blob")
    .slice(0, 100)
    .map((item) => item.path);
}

export async function getRepoCommits(
  owner: string,
  repo: string,
  limit = 10,
): Promise<GitHubCommit[]> {
  const response = await githubFetch(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/commits?per_page=${limit}`,
  );
  return response.json() as Promise<GitHubCommit[]>;
}
