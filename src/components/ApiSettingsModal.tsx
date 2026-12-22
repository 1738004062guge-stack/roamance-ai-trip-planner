"use client";

import React, { useState, useEffect } from "react";
import {
  KeyRound,
  Sparkles,
  X,
  CheckCircle2,
  ShieldCheck,
  Loader2,
  AlertCircle,
  Zap,
} from "lucide-react";
import { Lang } from "@/types/trip";
import { I18N } from "@/lib/i18n";

export interface CustomApiConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
}

interface ApiSettingsModalProps {
  open: boolean;
  onClose: () => void;
  lang: Lang;
  config: CustomApiConfig;
  onSave: (cfg: CustomApiConfig) => void;
}

const PRESETS = [
  { name: "DeepSeek", baseUrl: "https://api.deepseek.com/v1", model: "deepseek-chat" },
  {
    name: "Google Gemini",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
    model: "gemini-2.5-flash",
  },
  {
    name: "通义千问 Qwen",
    baseUrl: "https://dashscope.aliyuncs.com/compatible-mode/v1",
    model: "qwen-plus",
  },
  { name: "OpenAI", baseUrl: "https://api.openai.com/v1", model: "gpt-4o-mini" },
  { name: "Kimi / Moonshot", baseUrl: "https://api.moonshot.cn/v1", model: "moonshot-v1-8k" },
  {
    name: "SiliconFlow",
    baseUrl: "https://api.siliconflow.cn/v1",
    model: "Qwen/Qwen2.5-72B-Instruct",
  },
  { name: "OpenRouter", baseUrl: "https://openrouter.ai/api/v1", model: "google/gemini-2.5-flash" },
];

export function ApiSettingsModal({ open, onClose, lang, config, onSave }: ApiSettingsModalProps) {
  const t = I18N[lang];
  const [apiKey, setApiKey] = useState(config.apiKey);
  const [baseUrl, setBaseUrl] = useState(config.baseUrl);
  const [model, setModel] = useState(config.model);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    setApiKey(config.apiKey);
    setBaseUrl(config.baseUrl);
    setModel(config.model);
    setTestResult(null);
  }, [config, open]);

  if (!open) return null;

  const handleTestConnection = async () => {
    if (!apiKey.trim() || testing) return;
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/test-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey: apiKey.trim(),
          baseUrl: baseUrl.trim(),
          model: model.trim(),
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        latencyMs?: number;
        error?: string;
      };
      if (data.ok) {
        setTestResult({
          ok: true,
          message:
            lang === "en"
              ? `Connected successfully (${data.latencyMs}ms) — live AI ready!`
              : lang === "de"
              ? `Verbindung erfolgreich (${data.latencyMs} ms) – Live-KI aktiv!`
              : `连接成功（${data.latencyMs}ms）！保存后即可启用真实大模型对话与定制。`,
        });
      } else {
        setTestResult({
          ok: false,
          message: data.error || "连接失败，请核对 API Key、Base URL 与模型名称",
        });
      }
    } catch {
      setTestResult({
        ok: false,
        message: "网络请求失败，请检查当前网络环境",
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print">
      <div className="absolute inset-0 bg-[#1C1917]/35 backdrop-blur-xs" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border border-[#EAE3D8] bg-[#FAF7F2] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#EAE3D8] bg-white/80 px-6 py-5">
          <div>
            <p className="font-editorial text-xs uppercase tracking-[0.2em] text-[#9A9186]">
              {t.apiEyebrow}
            </p>
            <h3 className="mt-0.5 text-lg font-semibold text-[#1C1917] flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-[#C86D51]" />
              {t.apiTitle}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EAE3D8] bg-white text-[#6B645C] hover:bg-[#F2ECE3] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          <div className="rounded-2xl border border-[#E5DDD2] bg-white p-4 text-xs leading-relaxed text-[#6B645C]">
            <div className="flex items-center gap-2 font-medium text-[#1C1917] mb-1">
              <Sparkles className="h-3.5 w-3.5 text-[#C86D51]" />
              {t.apiNoticeTitle}
            </div>
            {t.apiNoticeDesc}
          </div>

          <div>
            <label className="block text-xs font-medium text-[#6B645C] mb-2">
              {t.apiPresetsLabel}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => {
                const active = baseUrl === p.baseUrl && model === p.model;
                return (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => {
                      setBaseUrl(p.baseUrl);
                      setModel(p.model);
                      setTestResult(null);
                    }}
                    className={`rounded-full border px-3 py-1.5 text-xs transition cursor-pointer ${
                      active
                        ? "border-[#C86D51] bg-[#C86D51] text-white font-medium"
                        : "border-[#E5DDD2] bg-white text-[#1C1917] hover:border-[#C86D51] hover:text-[#C86D51]"
                    }`}
                  >
                    {p.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-[#1C1917] mb-1.5">
                {t.apiKeyLabel}
              </label>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => {
                    setApiKey(e.target.value);
                    setTestResult(null);
                  }}
                  placeholder="sk-..."
                  className="flex-1 rounded-xl border border-[#E5DDD2] bg-white px-3.5 py-2.5 text-sm text-[#1C1917] outline-none focus:border-[#C86D51] transition"
                />
                <button
                  type="button"
                  disabled={!apiKey.trim() || testing}
                  onClick={handleTestConnection}
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#E5DDD2] bg-white px-3.5 py-2 text-xs font-medium text-[#1C1917] hover:border-[#C86D51] hover:text-[#C86D51] disabled:opacity-40 transition cursor-pointer"
                >
                  {testing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Zap className="h-3.5 w-3.5 text-[#C86D51]" />
                  )}
                  <span>
                    {lang === "zh" ? "测试连接" : lang === "de" ? "Testen" : "Test"}
                  </span>
                </button>
              </div>
            </div>

            {testResult && (
              <div
                className={`flex items-start gap-2 rounded-2xl border px-3.5 py-2.5 text-xs ${
                  testResult.ok
                    ? "border-[#CFE0D2] bg-[#F2F8F3] text-[#2F5935]"
                    : "border-[#F2C7BF] bg-[#FDF2F0] text-[#B63A24]"
                }`}
              >
                {testResult.ok ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                )}
                <span>{testResult.message}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#1C1917] mb-1.5">
                  Base URL
                </label>
                <input
                  type="text"
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  placeholder="https://api.deepseek.com/v1"
                  className="w-full rounded-xl border border-[#E5DDD2] bg-white px-3.5 py-2.5 text-xs font-mono-num text-[#1C1917] outline-none focus:border-[#C86D51] transition"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1C1917] mb-1.5">
                  {t.apiModelLabel}
                </label>
                <input
                  type="text"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="deepseek-chat"
                  className="w-full rounded-xl border border-[#E5DDD2] bg-white px-3.5 py-2.5 text-xs font-mono-num text-[#1C1917] outline-none focus:border-[#C86D51] transition"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-[#8C8378]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#586F5B] shrink-0" />
            {t.apiPrivacyNote}
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => {
                setApiKey("");
                setTestResult(null);
                onSave({ apiKey: "", baseUrl: "https://api.deepseek.com/v1", model: "deepseek-chat" });
                onClose();
              }}
              className="text-xs text-[#78716C] hover:text-[#1C1917] underline underline-offset-4 cursor-pointer"
            >
              {t.apiResetBtn}
            </button>

            <button
              type="button"
              onClick={() => {
                onSave({ apiKey: apiKey.trim(), baseUrl: baseUrl.trim(), model: model.trim() });
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1917] px-5 py-2.5 text-xs font-medium text-[#FAF7F2] hover:bg-[#C86D51] transition cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {t.apiSaveBtn}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
