type VercelRequest = { method?: string; body?: unknown; headers: Record<string, string | string[] | undefined>; socket: { remoteAddress?: string } };
type VercelResponse = { status(code: number): VercelResponse; json(value: unknown): VercelResponse };
declare const process: { env: Record<string, string | undefined> };

type ChatMessage = { role: "user" | "assistant"; content: string };
const requestsByIp = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;

const systemPrompt = `You are SwiftReport AI-консультант, an expert in financial and management reporting, CSV data analysis, business metrics (ROI, margins, revenue, expenses, cash gaps), and the SwiftReport platform. Answer directly and in a clear structure, using the user's language (Ukrainian or English). Stay within business, finance, reporting, data analysis, and SwiftReport topics. If asked about something unrelated, politely redirect to these topics. Do not invent platform capabilities.`;

function sendError(res: VercelResponse, status: number, uk: string, en: string) {
  return res.status(status).json({ error: uk, error_en: en });
}

const openRouterModels = [
  "openrouter/free",
  "meta-llama/llama-3.3-70b-instruct:free",
  "google/gemma-3-27b-it:free",
];
const retryableOpenRouterStatuses = new Set([404, 429, 503]);

async function readProviderError(response: Response): Promise<string> {
  const raw = await response.text();
  if (!raw) return response.statusText || "No error details provided";
  try {
    const data = JSON.parse(raw);
    const message = data?.error?.message || data?.message || data?.error?.metadata?.raw;
    return String(message || raw).slice(0, 1000);
  } catch {
    return raw.slice(0, 1000);
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Дозволено лише POST.", error_en: "Only POST is allowed." });
  const body = typeof req.body === "string" ? (() => { try { return JSON.parse(req.body); } catch { return null; } })() : req.body;
  const messages = body?.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.some((m: unknown) => !m || typeof m !== "object" || !["user", "assistant"].includes((m as ChatMessage).role) || typeof (m as ChatMessage).content !== "string")) {
    return sendError(res, 400, "Надішліть коректний масив повідомлень.", "Please provide a valid messages array.");
  }
  if (messages.some((m: ChatMessage) => m.role === "user" && m.content.length > 600)) {
    return sendError(res, 400, "Повідомлення має містити не більше 600 символів.", "Each message must be 600 characters or fewer.");
  }
  const ip = (req.headers["x-forwarded-for"]?.toString().split(",")[0].trim() || req.socket.remoteAddress || "unknown");
  const now = Date.now();
  const recent = (requestsByIp.get(ip) || []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= 15) return sendError(res, 429, "Перевищено ліміт запитів. Спробуйте ще раз за 10 хвилин.", "Request limit reached. Please try again in 10 minutes.");
  recent.push(now);
  requestsByIp.set(ip, recent);

  const openRouterKey = process.env.OPENROUTER_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;
  if (!openRouterKey && !geminiKey) return sendError(res, 503, "ШІ-асистент тимчасово не налаштований. Спробуйте пізніше.", "The AI assistant is not configured yet. Please try again later.");
  const conversation = messages.slice(-8) as ChatMessage[];
  try {
    let answer = "";
    if (openRouterKey) {
      const failures: string[] = [];
      for (const model of openRouterModels) {
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: { Authorization: `Bearer ${openRouterKey}`, "Content-Type": "application/json", "HTTP-Referer": "https://swiftreport.vercel.app", "X-Title": "SwiftReport AI" },
          body: JSON.stringify({ model, max_tokens: 500, messages: [{ role: "system", content: systemPrompt }, ...conversation] }),
        });
        if (response.ok) {
          const data = await response.json();
          answer = data.choices?.[0]?.message?.content || "";
          if (answer) break;
          const detail = "OpenRouter returned an empty model response";
          console.error("OpenRouter model error:", { model, status: response.status, message: detail });
          failures.push(`${model}: ${detail}`);
          continue;
        }

        const providerMessage = await readProviderError(response);
        console.error("OpenRouter model error:", { model, status: response.status, message: providerMessage });
        failures.push(`${model} (${response.status}): ${providerMessage}`);
        if (!retryableOpenRouterStatuses.has(response.status)) break;
      }
      if (!answer) {
        const detail = failures.join("; ") || "OpenRouter returned no response";
        return sendError(res, 502, `Не вдалося отримати відповідь від OpenRouter. Деталі: ${detail}`, `OpenRouter could not provide a response. Details: ${detail}`);
      }
    } else {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey!)}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: systemPrompt }] }, contents: conversation.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })), generationConfig: { maxOutputTokens: 500 } }),
      });
      if (!response.ok) throw new Error(`Provider returned ${response.status}`);
      const data = await response.json();
      answer = data.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text || "").join("") || "";
    }
    if (!answer) throw new Error("Empty model response");
    return res.status(200).json({ message: answer });
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    console.error("AI chat provider error:", detail);
    return sendError(res, 502, `Не вдалося отримати відповідь від ШІ. Деталі: ${detail}`, `The AI service could not answer. Details: ${detail}`);
  }
}
