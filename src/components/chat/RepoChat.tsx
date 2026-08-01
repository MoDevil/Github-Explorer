"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface RepoChatProps {
  owner: string;
  repoName: string;
}

export function RepoChat({ owner, repoName }: RepoChatProps) {
  const storageKey = `chat_${owner}_${repoName}`;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const messageListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedMessages = window.localStorage.getItem(storageKey);

    if (savedMessages) {
      try {
        const parsedMessages = JSON.parse(savedMessages) as ChatMessage[];
        if (Array.isArray(parsedMessages)) {
          setMessages(parsedMessages);
        }
      } catch {
        window.localStorage.removeItem(storageKey);
      }
    } else {
      setMessages([]);
    }

    setHasLoaded(true);
  }, [storageKey]);

  useEffect(() => {
    if (hasLoaded) {
      window.localStorage.setItem(storageKey, JSON.stringify(messages));
    }
  }, [hasLoaded, messages, storageKey]);

  useEffect(() => {
    messageListRef.current?.scrollTo({
      top: messageListRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [isLoading, messages]);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = input.trim();

    if (!content || isLoading) {
      return;
    }

    const userMessage: ChatMessage = { role: "user", content };
    const messagesForRequest = [...messages, userMessage];
    setMessages([...messagesForRequest, { role: "assistant", content: "" }]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/ai", {
        body: JSON.stringify({
          messages: messagesForRequest,
          repoName,
          repoOwner: owner,
          type: "chat",
        }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });

      if (!response.ok || !response.body) {
        throw new Error("Unable to answer this repository question.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }

        const chunk = decoder.decode(value, { stream: true });
        if (chunk) {
          setMessages((currentMessages) =>
            currentMessages.map((message, index) =>
              index === currentMessages.length - 1
                ? { ...message, content: message.content + chunk }
                : message,
            ),
          );
        }
      }

      const finalChunk = decoder.decode();
      if (finalChunk) {
        setMessages((currentMessages) =>
          currentMessages.map((message, index) =>
            index === currentMessages.length - 1
              ? { ...message, content: message.content + finalChunk }
              : message,
          ),
        );
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to answer this repository question.";
      setMessages((currentMessages) =>
        currentMessages.map((chatMessage, index) =>
          index === currentMessages.length - 1
            ? { ...chatMessage, content: message }
            : chatMessage,
        ),
      );
    } finally {
      setIsLoading(false);
    }
  }

  function clearChat() {
    setMessages([]);
    window.localStorage.removeItem(storageKey);
  }

  return (
    <section className="mt-3 rounded-lg border border-gray-800 bg-gray-950 p-4">
      <div className="flex items-center justify-between gap-4">
        <h3 className="font-medium text-white">ask about {repoName}</h3>
        <button
          className="text-xs text-gray-400 transition hover:text-white"
          onClick={clearChat}
          type="button"
        >
          clear chat
        </button>
      </div>
      <div
        className="mt-4 max-h-80 space-y-3 overflow-y-auto pr-1"
        ref={messageListRef}
      >
        {messages.length === 0 && (
          <p className="text-sm text-gray-500">Ask a question about this repository.</p>
        )}
        {messages.map((message, index) => (
          <div
            className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
            key={`${message.role}-${index}`}
          >
            <p
              className={`max-w-[85%] whitespace-pre-wrap rounded-lg px-3 py-2 text-sm ${
                message.role === "user"
                  ? "bg-blue-950 text-blue-100"
                  : "bg-gray-800 text-gray-200"
              }`}
            >
              {message.content || (isLoading && index === messages.length - 1 ? "..." : "")}
            </p>
          </div>
        ))}
      </div>
      <form className="mt-4 flex gap-2" onSubmit={sendMessage}>
        <input
          className="min-w-0 flex-1 rounded-lg border border-gray-800 bg-gray-900 px-3 py-2 text-sm text-white outline-none placeholder:text-gray-500 focus:border-gray-600"
          disabled={isLoading}
          onChange={(event) => setInput(event.target.value)}
          placeholder="ask a question"
          value={input}
        />
        <button
          className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-gray-950 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isLoading || !input.trim()}
          type="submit"
        >
          send
        </button>
      </form>
    </section>
  );
}
