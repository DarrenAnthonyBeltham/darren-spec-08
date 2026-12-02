import { NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const topic = String(body?.topic || "General Architecture").trim();
    const claim = String(body?.claim || "").trim();

    if (!claim) {
      return NextResponse.json({ error: "Claim text is required." }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is missing in .env.local." },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `You are a blunt, high-bar Principal Software Engineer reviewing a Mid-Senior engineering candidate's technical assumption.
      Domain / Track: ${topic}
      Candidate's Assumption / Claim:
      """
      ${claim}
      """
      Evaluate the technical accuracy strictly. Identify edge cases, production failure modes, security risks, or performance bottlenecks they missed. Give the 2026 production best practice and one concrete hands-on verification drill.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            verdict: {
              type: Type.STRING,
              enum: ["ACCURATE", "PARTIALLY RIGHT", "MISCONCEPTION"],
            },
            reality: {
              type: Type.STRING,
              description: "Direct technical correction or validation in 2-3 crisp sentences.",
            },
            failureMode: {
              type: Type.STRING,
              description: "Exact production failure mode or bottleneck if this assumption is shipped blindly.",
            },
            standard2026: {
              type: Type.STRING,
              description: "The concrete 2026 production pattern, library, or SQL/code approach to use instead.",
            },
            drill: {
              type: Type.STRING,
              description: "A 10-minute hands-on verification exercise to prove the concept.",
            },
          },
          required: ["verdict", "reality", "failureMode", "standard2026", "drill"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    return NextResponse.json(parsed);
  } catch (err) {
    const raw = err instanceof Error ? err.message : "Failed to evaluate claim.";
    let cleanMessage = raw;
    try {
      const nested = JSON.parse(raw);
      if (nested?.error?.message) {
        cleanMessage = nested.error.message;
      }
    } catch {
      cleanMessage = raw;
    }
    return NextResponse.json({ error: cleanMessage }, { status: 500 });
  }
}