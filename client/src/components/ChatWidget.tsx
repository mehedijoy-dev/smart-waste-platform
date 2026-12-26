"use client";

import { Bot, Send, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
  error?: boolean;
}

const SUGGESTIONS = [
  "How do I request a pickup?",
  "Which category is an old phone?",
  "How is plastic recycled?",
  "Give me waste reduction tips",
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    bottomRef.current?.scrollIntoView({ behavior: "auto", block: "end" });
  }, [messages, loading, open]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || loading) return;

    const next: Message[] = [
      ...messages.filter((m) => !m.error),
      { role: "user", content },
    ];
    setMessages(next);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/ai/chat`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: next
              .slice(-12)
              .map(({ role, content }) => ({ role, content })),
          }),
        },
      );
      const json = await res.json().catch(() => ({}));
      if (!res.ok)
        throw new Error(
          json.message || "The assistant is unavailable right now.",
        );
      setMessages([...next, { role: "assistant", content: json.reply }]);
    } catch (error) {
      setMessages([
        ...next,
        {
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "Something went wrong. Please try again.",
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open waste assistant"
        className="btn btn-primary btn-circle fixed bottom-4 right-4 z-50 h-14 w-14 shadow-lg"
      >
        <Bot size={26} />
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex h-[32rem] max-h-[80dvh] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-box border border-base-300 bg-base-100 shadow-2xl sm:w-96">
      <div className="flex items-center justify-between bg-primary px-4 py-3 text-primary-content">
        <div className="flex items-center gap-2 font-semibold">
          <Bot size={20} /> Waste assistant
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close"
          className="btn btn-ghost btn-sm btn-square"
        >
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto overscroll-contain bg-base-200 p-3">
        <div className="max-w-[85%] rounded-box bg-base-100 px-3 py-2 text-sm shadow-sm">
          Hi! I can help with recycling, waste categories and how to request a
          pickup. What would you like to know?
        </div>

        {messages.length === 0 && (
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((suggestion) => (
              <button
                type="button"
                key={suggestion}
                onClick={() => send(suggestion)}
                className="btn btn-outline btn-xs h-auto whitespace-normal py-1 text-left"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        {messages.map((message, i) => (
          <div
            key={i}
            className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] whitespace-pre-wrap rounded-box px-3 py-2 text-sm shadow-sm ${
                message.role === "user"
                  ? "bg-primary text-primary-content"
                  : message.error
                    ? "bg-error/10 text-error"
                    : "bg-base-100"
              }`}
            >
              {message.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="rounded-box bg-base-100 px-3 py-2 shadow-sm">
              <span className="loading loading-dots loading-sm" />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="flex gap-2 border-t border-base-300 p-3">
        <input
          className="input input-sm w-full"
          placeholder="Ask about waste or recycling"
          value={input}
          maxLength={1000}
          disabled={loading}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") send(input);
          }}
        />
        <button
          type="button"
          className="btn btn-primary btn-sm btn-square"
          disabled={loading || !input.trim()}
          onClick={() => send(input)}
          aria-label="Send"
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}
