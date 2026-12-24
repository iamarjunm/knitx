"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  MessageSquare,
  RotateCcw,
  Send,
  X,
} from "lucide-react";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import { DEFAULT_CHATBOT_CONFIG } from "@/lib/core-catalog";
import { cn } from "@/lib/utils";

interface ChatLink {
  label: string;
  href: string;
  meta?: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  links?: ChatLink[];
}

interface KnitxConciergeChatProps {
  isPriveChrome: boolean;
  palette: {
    bg: string;
    surface: string;
    ink: string;
    muted: string;
    accent: string;
    accentForeground: string;
    border: string;
  };
  pathname: string;
}

const SESSION_KEY = "knitx_concierge_history_v1";

function renderFormattedText(content: string) {
  const lines = content.split("\n");
  return lines.map((line, i) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <React.Fragment key={i}>
        {parts.map((part, j) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return (
              <strong key={j} className="font-semibold">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return <React.Fragment key={j}>{part}</React.Fragment>;
        })}
        {i < lines.length - 1 ? <br /> : null}
      </React.Fragment>
    );
  });
}

export default function KnitxConciergeChat({
  isPriveChrome,
  palette,
  pathname,
}: KnitxConciergeChatProps) {
  const { config } = useStorefrontConfig();
  const chatConfig = config.chatbot || DEFAULT_CHATBOT_CONFIG;

  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [suggestedPrompts, setSuggestedPrompts] = useState<string[]>(
    chatConfig.quickPrompts.length > 0
      ? chatConfig.quickPrompts
      : DEFAULT_CHATBOT_CONFIG.quickPrompts
  );
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: "welcome",
      role: "assistant",
      content: chatConfig.welcomeMessage || DEFAULT_CHATBOT_CONFIG.welcomeMessage,
    },
  ]);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = window.sessionStorage.getItem(SESSION_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ChatMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (!mounted) return;
    try {
      window.sessionStorage.setItem(
        SESSION_KEY,
        JSON.stringify(messages.slice(-20))
      );
    } catch {
      // Ignore storage errors
    }
  }, [messages, mounted]);

  useEffect(() => {
    if (chatConfig.quickPrompts.length > 0 && messages.length <= 1) {
      setSuggestedPrompts(chatConfig.quickPrompts);
    }
  }, [chatConfig.quickPrompts, messages.length]);

  useEffect(() => {
    if (open) {
      scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
      const timer = window.setTimeout(() => inputRef.current?.focus(), 140);
      return () => window.clearTimeout(timer);
    }
  }, [open, messages, sending]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!mounted || chatConfig.enabled === false) {
    return null;
  }

  // Keep trigger slightly elevated on mobile product/admin paths if needed
  const bottomOffset =
    pathname.startsWith("/core/") || pathname.startsWith("/product/")
      ? "bottom-20 sm:bottom-6"
      : "bottom-5 sm:bottom-6";

  const handleReset = () => {
    const fresh: ChatMessage[] = [
      {
        id: `welcome-${Date.now()}`,
        role: "assistant",
        content:
          chatConfig.welcomeMessage || DEFAULT_CHATBOT_CONFIG.welcomeMessage,
      },
    ];
    setMessages(fresh);
    setSuggestedPrompts(
      chatConfig.quickPrompts.length > 0
        ? chatConfig.quickPrompts
        : DEFAULT_CHATBOT_CONFIG.quickPrompts
    );
    try {
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore
    }
  };

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setSending(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: nextHistory.slice(-6).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        reply?: string;
        links?: ChatLink[];
        suggestedPrompts?: string[];
      };

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content:
          data.ok && data.reply
            ? data.reply
            : `Sorry, I couldn't process that right now. You can also reach us at ${chatConfig.supportEmail}.`,
        links: Array.isArray(data.links) ? data.links : [],
      };
      setMessages((prev) => [...prev, assistantMsg]);
      if (
        Array.isArray(data.suggestedPrompts) &&
        data.suggestedPrompts.length > 0
      ) {
        setSuggestedPrompts(data.suggestedPrompts.slice(0, 4));
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content: `Connection hiccup. Please try again or email ${chatConfig.supportEmail}.`,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const surfaceBg = isPriveChrome ? palette.surface : palette.bg;
  const headerBg = isPriveChrome ? palette.bg : palette.ink;
  const headerInk = isPriveChrome ? palette.ink : palette.bg;

  return (
    <div
      className={cn(
        "fixed right-4 z-40 flex flex-col items-end sm:right-6",
        bottomOffset
      )}
    >
      <AnimatePresence>
        {open ? (
          <motion.div
            id="kx-chatbot-panel"
            role="dialog"
            aria-label={chatConfig.assistantName}
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            style={{
              backgroundColor: surfaceBg,
              borderColor: palette.border,
              color: palette.ink,
            }}
            className="mb-3 flex h-[min(540px,76svh)] w-[min(370px,calc(100vw-2rem))] flex-col overflow-hidden rounded-xl border shadow-[0_24px_60px_rgba(0,0,0,0.22)]"
          >
            {/* Header */}
            <div
              style={{
                backgroundColor: headerBg,
                color: headerInk,
                borderColor: palette.border,
              }}
              className="flex items-center justify-between border-b px-4 py-3"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  style={{ backgroundColor: palette.accent }}
                  className="h-2 w-2 shrink-0 rounded-full"
                />
                <div className="min-w-0">
                  <div className="truncate font-syne text-xs font-extrabold uppercase tracking-[0.14em]">
                    {chatConfig.assistantName}
                  </div>
                  <div className="font-mono text-[9px] uppercase tracking-[0.16em] opacity-65">
                    {isPriveChrome ? "Privé Salon Assistant" : "Sizing · Core · Drops"}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  suppressHydrationWarning
                  aria-label="Reset conversation"
                  title="Reset chat"
                  onClick={handleReset}
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md opacity-70 transition-opacity hover:opacity-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  suppressHydrationWarning
                  aria-label="Close assistant"
                  onClick={() => setOpen(false)}
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md opacity-70 transition-opacity hover:opacity-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {messages.map((msg) => {
                const isUser = msg.role === "user";
                return (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex flex-col gap-1.5",
                      isUser ? "items-end" : "items-start"
                    )}
                  >
                    <div
                      style={
                        isUser
                          ? {
                              backgroundColor: palette.ink,
                              color: palette.bg,
                            }
                          : {
                              backgroundColor: isPriveChrome
                                ? palette.bg
                                : palette.surface,
                              color: palette.ink,
                              borderColor: palette.border,
                            }
                      }
                      className={cn(
                        "max-w-[88%] rounded-xl px-3.5 py-2.5 text-[12.5px] leading-relaxed",
                        isUser ? "rounded-br-sm" : "rounded-bl-sm border"
                      )}
                    >
                      {renderFormattedText(msg.content)}
                    </div>

                    {!isUser && msg.links && msg.links.length > 0 ? (
                      <div className="flex w-full max-w-[92%] flex-col gap-1.5 pt-0.5">
                        {msg.links.map((link) =>
                          link.href.startsWith("mailto:") ? (
                            <a
                              key={`${msg.id}-${link.href}`}
                              href={link.href}
                              style={{
                                borderColor: palette.border,
                                backgroundColor: surfaceBg,
                                color: palette.ink,
                              }}
                              className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-[11px] font-medium transition-opacity hover:opacity-80"
                            >
                              <span className="truncate">{link.label}</span>
                              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
                            </a>
                          ) : (
                            <Link
                              key={`${msg.id}-${link.href}`}
                              href={link.href}
                              onClick={() => setOpen(false)}
                              style={{
                                borderColor: palette.border,
                                backgroundColor: surfaceBg,
                                color: palette.ink,
                              }}
                              className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-opacity hover:opacity-80"
                            >
                              <div className="min-w-0">
                                <span className="block truncate text-[11.5px] font-semibold">
                                  {link.label}
                                </span>
                                {link.meta ? (
                                  <span
                                    style={{ color: palette.muted }}
                                    className="block truncate font-mono text-[9.5px] uppercase tracking-[0.1em]"
                                  >
                                    {link.meta}
                                  </span>
                                ) : null}
                              </div>
                              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
                            </Link>
                          )
                        )}
                      </div>
                    ) : null}
                  </div>
                );
              })}

              {sending ? (
                <div className="flex items-center gap-1.5 px-1 py-1">
                  <span
                    style={{ backgroundColor: palette.muted }}
                    className="h-1.5 w-1.5 animate-bounce rounded-full"
                  />
                  <span
                    style={{ backgroundColor: palette.muted }}
                    className="h-1.5 w-1.5 animate-bounce rounded-full [animation-delay:120ms]"
                  />
                  <span
                    style={{ backgroundColor: palette.muted }}
                    className="h-1.5 w-1.5 animate-bounce rounded-full [animation-delay:240ms]"
                  />
                </div>
              ) : null}
              <div ref={scrollEndRef} />
            </div>

            {/* Quick Prompt Chips */}
            {suggestedPrompts.length > 0 ? (
              <div
                style={{ borderColor: palette.border }}
                className="no-scrollbar flex gap-1.5 overflow-x-auto border-t px-3 py-2"
              >
                {suggestedPrompts.slice(0, 4).map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    suppressHydrationWarning
                    disabled={sending}
                    onClick={() => void sendMessage(prompt)}
                    style={{
                      borderColor: palette.border,
                      color: palette.ink,
                      backgroundColor: isPriveChrome
                        ? palette.bg
                        : palette.surface,
                    }}
                    className="shrink-0 cursor-pointer rounded-full border px-2.5 py-1 text-[10.5px] font-medium transition-opacity hover:opacity-75 disabled:opacity-40"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            ) : null}

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(input);
              }}
              style={{ borderColor: palette.border }}
              className="flex items-center gap-2 border-t px-3 py-2.5"
            >
              <input
                ref={inputRef}
                id="kx-chatbot-input"
                type="text"
                suppressHydrationWarning
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about sizing, GSM, Core, Privé..."
                style={{
                  backgroundColor: isPriveChrome ? palette.bg : palette.surface,
                  borderColor: palette.border,
                  color: palette.ink,
                }}
                className="h-9 flex-1 rounded-lg border px-3 text-[12.5px] focus:border-current focus:outline-none"
              />
              <button
                type="submit"
                suppressHydrationWarning
                disabled={sending || !input.trim()}
                aria-label="Send message"
                style={{
                  backgroundColor: palette.ink,
                  color: palette.bg,
                }}
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-opacity hover:opacity-85 disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <button
        id="kx-chatbot-trigger"
        type="button"
        suppressHydrationWarning
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "Close KNITX Concierge" : "Open KNITX Concierge"}
        style={{
          backgroundColor: isPriveChrome ? palette.accent : palette.ink,
          color: isPriveChrome ? palette.accentForeground : palette.bg,
          borderColor: palette.border,
        }}
        className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full border px-4 shadow-[0_10px_30px_rgba(0,0,0,0.22)] transition-transform hover:scale-[1.03] active:scale-[0.98]"
      >
        {open ? (
          <X className="h-4 w-4" />
        ) : (
          <MessageSquare className="h-4 w-4" />
        )}
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em]">
          {open ? "Close" : "Concierge"}
        </span>
      </button>
    </div>
  );
}
