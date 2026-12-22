"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Loader2, Send, Trash2, X } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { Product } from "@/types/api";
import { AssistantProductCard } from "./assistant-product-card";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  products?: Product[];
  error?: boolean;
  retryText?: string;
};

type AiChatData = { reply: string; products: Product[] };

const suggestions = [
  "Plan a weekly grocery list for 2 people",
  "Dinner ideas with chicken",
  "How much rice for 4 people?",
  "Cheaper alternatives to what's out of stock",
];

export function ChatPanel({ onClose }: { onClose: () => void }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const counter = useRef(0);
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [messages, pending]);

  const nextId = () => {
    counter.current += 1;
    return `ai-${counter.current}`;
  };

  const request = (text: string, base: ChatMessage[]) => {
    if (pending || !text.trim()) return;
    setPending(true);
    const history = base
      .filter((message) => !message.error)
      .map((message) => ({ role: message.role, text: message.text }))
      .slice(-6);

    void api<AiChatData>("/ai/chat", { method: "POST", body: { message: text.trim(), history } })
      .then((response) => {
        setMessages([
          ...base,
          { id: nextId(), role: "assistant", text: response.data.reply, products: response.data.products },
        ]);
      })
      .catch((error: unknown) => {
        const messageText =
          error instanceof ApiError && error.status === 429
            ? error.message
            : "The assistant could not answer right now.";
        setMessages([
          ...base,
          { id: nextId(), role: "assistant", text: messageText, error: true, retryText: text },
        ]);
      })
      .finally(() => setPending(false));
  };

  const send = (text: string) => {
    if (pending || !text.trim()) return;
    const base = [...messages, { id: nextId(), role: "user" as const, text: text.trim() }];
    setMessages(base);
    setInput("");
    request(text.trim(), base);
  };

  const retry = (message: ChatMessage) => {
    if (!message.retryText) return;
    const base = messages.filter((item) => item.id !== message.id);
    setMessages(base);
    request(message.retryText, base);
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between gap-2 border-b p-3">
        <div className="min-w-0">
          <p className="font-heading font-semibold">Grocery assistant</p>
          <p className="truncate text-xs text-muted-foreground">Products, meals and quantities</p>
        </div>
        <div className="flex items-center gap-1">
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Clear chat" onClick={() => setConfirmOpen(true)}>
            <Trash2 />
          </Button>
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Close" onClick={onClose}>
            <X />
          </Button>
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {messages.length === 0 && !pending && (
          <div className="flex h-full flex-col justify-center gap-3">
            <p className="text-sm text-muted-foreground">Ask me anything about groceries.</p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((suggestion) => (
                <Button
                  key={suggestion}
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-auto whitespace-normal text-left"
                  onClick={() => send(suggestion)}
                >
                  {suggestion}
                </Button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div className={`max-w-[92%] ${message.role === "user" ? "" : "space-y-2"}`}>
              <div
                className={`rounded-lg px-3 py-2 text-sm whitespace-pre-line ${
                  message.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : message.error
                      ? "bg-destructive/10 text-destructive"
                      : "bg-muted text-foreground"
                }`}
              >
                <p>{message.text}</p>
                {message.error && message.retryText && (
                  <Button type="button" variant="link" size="sm" className="mt-1 px-0" disabled={pending} onClick={() => retry(message)}>
                    <AlertCircle data-icon="inline-start" /> Retry
                  </Button>
                )}
              </div>
              {message.products && message.products.length > 0 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {message.products.map((product) => (
                    <AssistantProductCard key={product._id} product={product} />
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {pending && (
          <div className="flex justify-start">
            <div className="flex items-center gap-1 rounded-lg bg-muted px-3 py-2.5" aria-label="Assistant is typing">
              <span className="size-1.5 animate-pulse rounded-full bg-muted-foreground" />
              <span className="size-1.5 animate-pulse rounded-full bg-muted-foreground [animation-delay:150ms]" />
              <span className="size-1.5 animate-pulse rounded-full bg-muted-foreground [animation-delay:300ms]" />
            </div>
          </div>
        )}
        <div ref={bottom} />
      </div>

      <div className="border-t p-3">
        <div className="flex items-end gap-2">
          <Textarea
            value={input}
            maxLength={500}
            disabled={pending}
            placeholder="Ask about groceries..."
            aria-label="Message"
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                send(input);
              }
            }}
            className="min-h-10 max-h-24 flex-1 resize-none"
          />
          <Button
            type="button"
            size="icon-lg"
            aria-label="Send message"
            disabled={pending || input.trim().length === 0}
            onClick={() => send(input)}
          >
            {pending ? <Loader2 className="animate-spin" /> : <Send />}
          </Button>
        </div>
        <p className="mt-1 text-right text-xs text-muted-foreground">{input.length}/500</p>
      </div>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear chat?</AlertDialogTitle>
            <AlertDialogDescription>This removes the conversation from this session.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => setMessages([])}>Clear chat</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
