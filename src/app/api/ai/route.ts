import { NextRequest } from "next/server";
import { generateText } from "@/lib/ai/provider";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = (await request.json()) as { prompt?: unknown; type?: unknown };

  if (
    (body.type !== "summary" && body.type !== "chat") ||
    typeof body.prompt !== "string" ||
    !body.prompt.trim()
  ) {
    return new Response("Invalid AI request.", { status: 400 });
  }

  const stream = await generateText(body.prompt);

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
