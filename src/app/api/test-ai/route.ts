import { NextRequest, NextResponse } from "next/server";

interface TestAiRequest {
  apiKey?: string;
  baseUrl?: string;
  model?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as TestAiRequest;
    const apiKey = body.apiKey?.trim() || process.env.OPENAI_API_KEY?.trim() || "";
    const rawBaseUrl = (
      body.baseUrl?.trim() ||
      process.env.OPENAI_BASE_URL?.trim() ||
      "https://api.openai.com/v1"
    ).replace(/\/+$/, "");
    const chatUrl = /\/chat\/completions$/i.test(rawBaseUrl)
      ? rawBaseUrl
      : `${rawBaseUrl}/chat/completions`;
    const model = body.model?.trim() || process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";

    if (!apiKey) {
      return NextResponse.json(
        { ok: false, error: "请先填写有效的 API Key" },
        { status: 400 }
      );
    }

    const t0 = Date.now();
    const res = await fetch(chatUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        max_tokens: 16,
        temperature: 0,
        messages: [{ role: "user", content: "Reply with OK" }],
      }),
      signal: AbortSignal.timeout(12000),
    });

    const latencyMs = Date.now() - t0;
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      let detail = `HTTP ${res.status}`;
      try {
        const parsed = JSON.parse(errText) as { error?: { message?: string } };
        if (parsed?.error?.message) detail = parsed.error.message;
      } catch {
        if (errText) detail = errText.slice(0, 140);
      }
      return NextResponse.json({ ok: false, error: detail, latencyMs }, { status: 200 });
    }

    return NextResponse.json({ ok: true, model, latencyMs });
  } catch (err) {
    const message = err instanceof Error ? err.message : "连接超时或网络不可达";
    return NextResponse.json({ ok: false, error: message }, { status: 200 });
  }
}
