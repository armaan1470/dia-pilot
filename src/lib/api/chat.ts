export interface SendChatMessageParams {
  message: string;
  language: "ar" | "en";
  conversationId?: string;
}

export interface ChatMessageResponse {
  conversationId: string;
  /** Needed to rate the reply. Missing from backends without the rating API. */
  messageId?: string;
  reply: string;
  language: "ar" | "en";
  safety: "emergency_escalation" | "safety_rule" | null;
}

/**
 * Send a chat message to the DiaPilot AI assistant
 */
export async function sendChatMessage(
  params: SendChatMessageParams
): Promise<ChatMessageResponse> {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    throw new Error("Chat request failed");
  }

  return response.json();
}

export type MessageRating = "up" | "down";

/** Rates an assistant reply. `null` clears the rating. */
export async function rateChatMessage(
  messageId: string,
  rating: MessageRating | null
): Promise<void> {
  const response = await fetch(`/api/chat/messages/${messageId}/rating`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ rating }),
  });

  if (!response.ok) {
    throw new Error("Rating failed");
  }
}
