import { GoogleGenerativeAI } from "@google/generative-ai";
import Groq from "groq-sdk";
import OpenAI from "openai";

const encoder = new TextEncoder();
const unavailableMessage =
  "sorry, all ai providers are currently unavailable. please try again later.";

function textStream(text: string): ReadableStream<Uint8Array> {
  return new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(text));
      controller.close();
    },
  });
}

function streamFromChunks(
  getChunks: () => AsyncIterable<string>,
): ReadableStream<Uint8Array> {
  return new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of getChunks()) {
          if (chunk) {
            controller.enqueue(encoder.encode(chunk));
          }
        }
      } catch {
        controller.enqueue(encoder.encode("\n\nThe response stream was interrupted."));
      } finally {
        controller.close();
      }
    },
  });
}

async function tryGroq(apiKey: string, prompt: string): Promise<ReadableStream<Uint8Array>> {
  const groq = new Groq({ apiKey });
  const completion = await groq.chat.completions.create({
    messages: [{ role: "user", content: prompt }],
    model: "llama-3.3-70b-versatile",
    stream: true,
  });

  return streamFromChunks(async function* () {
    for await (const chunk of completion) {
      yield chunk.choices[0]?.delta?.content ?? "";
    }
  });
}

async function tryOpenAICompatible(
  baseURL: string,
  apiKey: string,
  model: string,
  prompt: string,
): Promise<ReadableStream<Uint8Array>> {
  const client = new OpenAI({ apiKey, baseURL });
  const completion = await client.chat.completions.create({
    messages: [{ role: "user", content: prompt }],
    model,
    stream: true,
  });

  return streamFromChunks(async function* () {
    for await (const chunk of completion) {
      yield chunk.choices[0]?.delta?.content ?? "";
    }
  });
}

async function tryGemini(apiKey: string, prompt: string): Promise<ReadableStream<Uint8Array>> {
  const gemini = new GoogleGenerativeAI(apiKey);
  const model = gemini.getGenerativeModel({ model: "gemini-2.0-flash" });
  const result = await model.generateContentStream(prompt);

  return streamFromChunks(async function* () {
    for await (const chunk of result.stream) {
      yield chunk.text();
    }
  });
}

async function tryHuggingFace(
  apiKey: string,
  prompt: string,
): Promise<ReadableStream<Uint8Array>> {
  const response = await fetch(
    "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.3",
    {
      body: JSON.stringify({ inputs: prompt, stream: true }),
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      method: "POST",
    },
  );

  if (!response.ok || !response.body) {
    throw new Error("huggingface request failed");
  }

  return new ReadableStream({
    async start(controller) {
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let pending = "";

      if (!reader) {
        controller.close();
        return;
      }

      try {
        while (true) {
          const { done, value } = await reader.read();
          pending += decoder.decode(value, { stream: !done });
          const lines = pending.split("\n");
          pending = lines.pop() ?? "";

          for (const line of lines) {
            if (!line.startsWith("data: ")) {
              continue;
            }

            const payload = line.slice(6).trim();
            if (payload === "[DONE]") {
              continue;
            }

            try {
              const data = JSON.parse(payload) as {
                generated_text?: string;
                token?: { text?: string };
              };
              const text = data.token?.text ?? data.generated_text;
              if (text) {
                controller.enqueue(encoder.encode(text));
              }
            } catch {
              // ignore malformed stream events
            }
          }

          if (done) {
            break;
          }
        }
      } catch {
        controller.enqueue(encoder.encode("\n\nThe response stream was interrupted."));
      } finally {
        controller.close();
      }
    },
  });
}

export async function generateText(prompt: string): Promise<ReadableStream<Uint8Array>> {
  const groqKeys = [process.env.GROQ_API_KEY_1, process.env.GROQ_API_KEY_2];
  for (const apiKey of groqKeys) {
    if (!apiKey) {
      continue;
    }

    try {
      return await tryGroq(apiKey, prompt);
    } catch {
      // try the next key or provider
    }
  }

  const openAIProviders = [
    ["https://api.cerebras.ai/v1", process.env.CEREBRAS_API_KEY_1, "llama3.1-70b"],
    ["https://api.sambanova.ai/v1", process.env.SAMBANOVA_API_KEY_1, "Meta-Llama-3.1-70B-Instruct"],
    ["https://openrouter.ai/api/v1", process.env.OPENROUTER_API_KEY_1, "meta-llama/llama-3.1-8b-instruct:free"],
  ] as const;

  for (const [baseURL, apiKey, model] of openAIProviders) {
    if (!apiKey) {
      continue;
    }

    try {
      return await tryOpenAICompatible(baseURL, apiKey, model, prompt);
    } catch {
      // try the next provider
    }
  }

  const geminiKeys = [process.env.GEMINI_API_KEY_1, process.env.GEMINI_API_KEY_2];
  for (const apiKey of geminiKeys) {
    if (!apiKey) {
      continue;
    }

    try {
      return await tryGemini(apiKey, prompt);
    } catch {
      // try the next key or provider
    }
  }

  if (process.env.HUGGINGFACE_API_KEY_1) {
    try {
      return await tryHuggingFace(process.env.HUGGINGFACE_API_KEY_1, prompt);
    } catch {
      // return the user-facing fallback below
    }
  }

  return textStream(unavailableMessage);
}
