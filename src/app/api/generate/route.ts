import { NextRequest, NextResponse } from "next/server";
import { generateTripWithAI } from "@/lib/ai-engine";
import { GenerateTripRequest } from "@/types/trip";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as GenerateTripRequest;
    const trip = await generateTripWithAI(body);
    return NextResponse.json({ trip });
  } catch (error) {
    console.error("[POST /api/generate]", error);
    return NextResponse.json(
      { error: "行程生成失败，请稍后重试" },
      { status: 500 }
    );
  }
}
