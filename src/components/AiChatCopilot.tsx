"use client";

import React, { useRef, useEffect, useState } from "react";
import { Send, Sparkles, CheckCircle2, Wand2, Loader2 } from "lucide-react";
import { ChatMessage, Lang } from "@/types/trip";
import { I18N } from "@/lib/i18n";

interface AiChatCopilotProps {
  messages: ChatMessage[];
  activeDay: number;
  lang: Lang;
  loading: boolean;
  onSendMessage: (text: string) => void;
}

export function AiChatCopilot({
  messages,
  activeDay,
  lang,
  loading,
  onSendMessage,
}: AiChatCopilotProps) {
  const t = I18N[lang];
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    onSendMessage(input.trim());
    setInput("");
  };

  return (
    <div className="flex h-[560px] flex-col overflow-hidden rounded-3xl border border-[#EAE3D8] bg-white shadow-[0_8px_30px_rgba(38,30,22,0.03)]">
      <div className="flex items-center justify-between border-b border-[#EAE3D8] bg-[#FAF7F2]/70 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1C1917] text-[#FAF7F2]">
            <Wand2 className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#1C1917]">{t.chatTitle}</h3>
            <p className="text-[11px] text-[#78716C]">{t.chatSubtitle(activeDay)}</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#EDF2EE] px-2.5 py-1 text-[11px] font-medium text-[#586F5B]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#586F5B]" />
          {t.chatOnline}
        </span>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#FCFBF9]">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
          >
            <div
              className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-[#1C1917] text-[#FAF7F2] rounded-br-md"
                  : "border border-[#EAE3D8] bg-white text-[#1C1917] rounded-bl-md shadow-xs"
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.content}</p>
              {msg.changesSummary && msg.changesSummary.length > 0 && (
                <div className="mt-3 space-y-1.5 border-t border-[#F0EAE0] pt-2.5">
                  {msg.changesSummary.map((change, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 text-xs text-[#586F5B]">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>{change}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <span className="mt-1 px-1 font-mono-num text-[10px] text-[#A8A095]">
              {msg.timestamp}
            </span>
          </div>
        ))}

        {loading && (
          <div className="flex items-start">
            <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-md border border-[#EAE3D8] bg-white px-4 py-3 text-xs text-[#6B645C] shadow-xs">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#C86D51]" />
              {t.chatThinking}
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-[#F0EAE0] bg-white px-4 pt-3 pb-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#C86D51]" />
          {t.chatQuickPrompts.map((q) => (
            <button
              key={q}
              type="button"
              disabled={loading}
              onClick={() => onSendMessage(q)}
              className="shrink-0 rounded-full border border-[#EAE3D8] bg-[#FAF7F2] px-3 py-1 text-[11px] text-[#57514A] hover:border-[#C86D51] hover:bg-[#F8ECE8] hover:text-[#C86D51] transition disabled:opacity-50 cursor-pointer"
            >
              {q}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-2 mb-2 flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            placeholder={t.chatPlaceholder}
            className="flex-1 rounded-full border border-[#E5DDD2] bg-[#FAF7F2] px-4 py-2.5 text-xs sm:text-sm text-[#1C1917] placeholder:text-[#9A9186] outline-none focus:border-[#C86D51] focus:bg-white transition"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1C1917] text-[#FAF7F2] hover:bg-[#C86D51] disabled:opacity-40 transition cursor-pointer"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
