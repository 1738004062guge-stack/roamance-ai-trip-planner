import { NextRequest, NextResponse } from "next/server";
import { refineTripWithAI } from "@/lib/ai-engine";
import { ChatRefineRequest } from "@/types/trip";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ChatRefineRequest;
    if (!body?.trip || !body?.message?.trim()) {
      return NextResponse.json(
        { error: "缺少行程数据或对话内容" },
        { status: 400 }
      );
    }
    const result = await refineTripWithAI(body);
    return NextResponse.json(result);
  } catch (error) {
    console.error("[POST /api/chat]", error);
    return NextResponse.json(
      { error: "AI 微调暂时遇到问题，请重试" },
      { status: 500 }
    );
  }
}
