"use client";

import React, { useState } from "react";
import { MessageSquare, Plus, X } from "lucide-react";
import { AdminSwitch } from "@/components/admin/AdminUi";
import {
  DEFAULT_CHATBOT_CONFIG,
  type ChatbotConfig,
  type StorefrontConfig,
} from "@/lib/core-catalog";

interface ChatbotSettingsCardProps {
  draft: StorefrontConfig;
  patchDraft: <K extends keyof StorefrontConfig>(
    key: K,
    value: StorefrontConfig[K]
  ) => void;
}

export default function ChatbotSettingsCard({
  draft,
  patchDraft,
}: ChatbotSettingsCardProps) {
  const chatbot: ChatbotConfig = draft.chatbot || DEFAULT_CHATBOT_CONFIG;
  const [newPrompt, setNewPrompt] = useState("");

  const updateChatbot = (patch: Partial<ChatbotConfig>) => {
    patchDraft("chatbot", {
      ...chatbot,
      ...patch,
    });
  };

  const handleAddPrompt = () => {
    const clean = newPrompt.trim();
    if (!clean) return;
    if (chatbot.quickPrompts.length >= 6) return;
    if (chatbot.quickPrompts.some((p) => p.toLowerCase() === clean.toLowerCase())) {
      setNewPrompt("");
      return;
    }
    updateChatbot({ quickPrompts: [...chatbot.quickPrompts, clean] });
    setNewPrompt("");
  };

  const handleRemovePrompt = (prompt: string) => {
    updateChatbot({
      quickPrompts: chatbot.quickPrompts.filter((p) => p !== prompt),
    });
  };

  return (
    <div
      id="kx-admin-chatbot-card"
      className="rounded-xl border border-[#E8E8EC] bg-white p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#ECECF0] pb-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#111114] text-white">
            <MessageSquare className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#111114]">
              KNITX Concierge Chatbot
            </h3>
            <p className="mt-0.5 text-xs text-[#6B6B73]">
              Floating storefront assistant for sizing, GSM specs, Core search,
              Privé drops, and order help. Runs at ₹0/mo with built-in catalog
              intelligence — optionally add{" "}
              <code className="rounded bg-[#F4F4F6] px-1 py-0.5 font-mono text-[10.5px]">
                GEMINI_API_KEY
              </code>{" "}
              to upgrade replies with Gemini Flash.
            </p>
          </div>
        </div>

        <AdminSwitch
          id="kx-admin-chatbot-toggle"
          checked={chatbot.enabled !== false}
          onCheckedChange={(checked) => updateChatbot({ enabled: checked })}
          label={chatbot.enabled !== false ? "Active" : "Hidden"}
        />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label
            htmlFor="kx-chatbot-name"
            className="mb-1.5 block text-[11px] font-medium text-[#55555C]"
          >
            Assistant Name
          </label>
          <input
            id="kx-chatbot-name"
            type="text"
            suppressHydrationWarning
            value={chatbot.assistantName}
            onChange={(e) => updateChatbot({ assistantName: e.target.value })}
            className="h-10 w-full rounded-lg border border-[#E8E8EC] bg-[#FAFAFB] px-3 text-xs text-[#111114] focus:border-[#111114] focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="kx-chatbot-email"
            className="mb-1.5 block text-[11px] font-medium text-[#55555C]"
          >
            Support Email
          </label>
          <input
            id="kx-chatbot-email"
            type="email"
            suppressHydrationWarning
            value={chatbot.supportEmail}
            onChange={(e) => updateChatbot({ supportEmail: e.target.value })}
            className="h-10 w-full rounded-lg border border-[#E8E8EC] bg-[#FAFAFB] px-3 text-xs text-[#111114] focus:border-[#111114] focus:bg-white focus:outline-none"
          />
        </div>
        <div className="md:col-span-2">
          <label
            htmlFor="kx-chatbot-welcome"
            className="mb-1.5 block text-[11px] font-medium text-[#55555C]"
          >
            Welcome Message
          </label>
          <textarea
            id="kx-chatbot-welcome"
            rows={2}
            suppressHydrationWarning
            value={chatbot.welcomeMessage}
            onChange={(e) => updateChatbot({ welcomeMessage: e.target.value })}
            className="w-full rounded-lg border border-[#E8E8EC] bg-[#FAFAFB] px-3 py-2 text-xs text-[#111114] focus:border-[#111114] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-5 border-t border-[#ECECF0] pt-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[11px] font-medium text-[#55555C]">
            Quick Prompt Chips ({chatbot.quickPrompts.length}/6)
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {chatbot.quickPrompts.map((prompt) => (
            <span
              key={prompt}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E8EC] bg-[#FAFAFB] px-3 py-1 text-xs text-[#111114]"
            >
              <span>{prompt}</span>
              <button
                type="button"
                suppressHydrationWarning
                aria-label={`Remove ${prompt}`}
                onClick={() => handleRemovePrompt(prompt)}
                className="cursor-pointer text-[#8E8E96] hover:text-[#111114]"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
        {chatbot.quickPrompts.length < 6 ? (
          <div className="mt-3 flex gap-2">
            <input
              type="text"
              suppressHydrationWarning
              value={newPrompt}
              onChange={(e) => setNewPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddPrompt();
                }
              }}
              placeholder="Add quick prompt (e.g. Hoodies under ₹4000)"
              className="h-9 flex-1 rounded-lg border border-[#E8E8EC] bg-[#FAFAFB] px-3 text-xs text-[#111114] focus:border-[#111114] focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              suppressHydrationWarning
              onClick={handleAddPrompt}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#E8E8EC] bg-white px-3 text-xs font-medium text-[#111114] hover:border-[#111114]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
