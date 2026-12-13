import { GoogleGenAI } from "@google/genai";

// Hosted chat endpoint (Vercel serverless function at /api/chat).
// The local dev server (server.ts) reuses generateChatReply from here.

export type ChatMessage = { role: string; text: string };

const SYSTEM_INSTRUCTION =
  "You are a knowledgeable and compassionate Islamic assistant. Answer questions about Islam, Quran, Hadith, Fiqh, and Islamic history accurately and respectfully. Do not issue fatwas. Keep your answers concise, informative, and formatted with markdown.";

// Limits so the public endpoint can't be used to send huge requests on the key owner's bill.
const MAX_MESSAGES = 30;
const MAX_MESSAGE_CHARS = 4000;

export class ChatError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function generateChatReply(messages: unknown): Promise<string> {
  if (!Array.isArray(messages) || messages.length === 0) {
    throw new ChatError(400, "Invalid messages array");
  }
  const recent = messages.slice(-MAX_MESSAGES) as ChatMessage[];
  for (const m of recent) {
    if (!m || typeof m.text !== "string" || typeof m.role !== "string") {
      throw new ChatError(400, "Invalid message");
    }
    if (m.text.length > MAX_MESSAGE_CHARS) {
      throw new ChatError(413, "Message is too long");
    }
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new ChatError(500, "GEMINI_API_KEY is missing");
  }

  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
    contents: recent.map((m) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.text }],
    })),
    config: { systemInstruction: SYSTEM_INSTRUCTION },
  });
  return response.text ?? "";
}

// The Android app runs from its own origin (https://localhost), so allow cross-origin calls.
const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...CORS_HEADERS },
  });
}

export function OPTIONS(): Response {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = (await request.json().catch(() => null)) as { messages?: unknown } | null;
    const text = await generateChatReply(body?.messages);
    return json({ text });
  } catch (error: any) {
    const status = error instanceof ChatError ? error.status : 500;
    if (status === 500) console.error("Chat API error:", error);
    return json({ error: error?.message || "Failed to generate response" }, status);
  }
}
