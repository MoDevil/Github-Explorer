import { NextRequest } from "next/server";
import { generateText, type AIMessage } from "@/lib/ai/provider";
import {
  getRepoCommits,
  getRepoReadme,
  getRepoTree,
} from "@/lib/github/client";

export const runtime = "nodejs";

function isMessageList(value: unknown): value is AIMessage[] {
  return (
    Array.isArray(value) &&
    value.every(
      (message) =>
        typeof message === "object" &&
        message !== null &&
        (message.role === "user" || message.role === "assistant") &&
        typeof message.content === "string",
    )
  );
}

function buildSystemPrompt(
  owner: string,
  repo: string,
  readme: string | null,
  tree: string[],
  commits: { commit: { author: { date: string }; message: string } }[],
): string {
  const formattedCommits = commits
    .map((commit) => `${commit.commit.author.date}: ${commit.commit.message}`)
    .join("\n");

  return `you are a helpful assistant that answers questions about the github repository ${owner}/${repo}.
use only the information provided below. do not use any prior knowledge about this repo.
if the answer is not in the provided data, say you don't have enough information.

--- readme ---
${readme?.slice(0, 3000) || "no readme available"}

--- file structure ---
${tree.join("\n") || "no files available"}

--- recent commits ---
${formattedCommits || "no recent commits available"}`;
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as {
    messages?: unknown;
    prompt?: unknown;
    repoName?: unknown;
    repoOwner?: unknown;
    type?: unknown;
  };

  if (body.type === "summary") {
    if (typeof body.prompt !== "string" || !body.prompt.trim()) {
      return new Response("Invalid AI request.", { status: 400 });
    }

    const stream = await generateText(body.prompt);
    return new Response(stream, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  if (
    body.type !== "chat" ||
    typeof body.repoOwner !== "string" ||
    !body.repoOwner.trim() ||
    typeof body.repoName !== "string" ||
    !body.repoName.trim() ||
    !isMessageList(body.messages) ||
    body.messages.length === 0
  ) {
    return new Response("Invalid AI request.", { status: 400 });
  }

  try {
    const owner = body.repoOwner.trim();
    const repo = body.repoName.trim();
    const [readme, tree, commits] = await Promise.all([
      getRepoReadme(owner, repo),
      getRepoTree(owner, repo),
      getRepoCommits(owner, repo),
    ]);
    const latestMessage = body.messages.at(-1)?.content ?? "";
    const systemPrompt = buildSystemPrompt(owner, repo, readme, tree, commits);
    const stream = await generateText(latestMessage, body.messages, systemPrompt);

    return new Response(stream, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  } catch {
    return new Response("Unable to load repository context. Please try again.", {
      status: 500,
    });
  }
}
