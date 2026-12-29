import { NextResponse } from "next/server";
import { callBackend } from "@/lib/api/backend";

interface ChatRequest {
  message: string;
  language: "ar" | "en";
  conversationId?: string;
}

interface ChatResponse {
  conversationId: string;
  messageId?: string;
  reply: string;
  language: "ar" | "en";
  safety: "emergency_escalation" | "safety_rule" | null;
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { message, language, conversationId } = body as Partial<ChatRequest>;
  if (
    typeof message !== "string" ||
    !message.trim() ||
    message.length > 4000 ||
    (language !== "ar" && language !== "en") ||
    (conversationId !== undefined && typeof conversationId !== "string")
  ) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  try {
    const response = await callBackend("/chat", {
      method: "POST",
      body: JSON.stringify({ message: message.trim(), language, conversationId }),
      authenticated: true,
    });

    if (response.status === 401) {
      return NextResponse.json({ error: "Not signed in" }, { status: 401 });
    }
    if (!response.ok) {
      return NextResponse.json({ error: "Chat service unavailable" }, { status: 502 });
    }

    const result = (await response.json()) as Partial<ChatResponse>;
    if (typeof result.conversationId !== "string" || typeof result.reply !== "string") {
      return NextResponse.json({ error: "Invalid chat response" }, { status: 502 });
    }

    return NextResponse.json({
      conversationId: result.conversationId,
      messageId: result.messageId,
      reply: result.reply,
      language: result.language,
      safety: result.safety,
    });
  } catch {
    return NextResponse.json({ error: "Chat service unavailable" }, { status: 502 });
  }
}
