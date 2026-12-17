type VercelRequest = { method?: string; body?: unknown; headers: Record<string, string | string[] | undefined>; socket: { remoteAddress?: string } };
type VercelResponse = { status(code: number): VercelResponse; json(value: unknown): VercelResponse };
declare const process: { env: Record<string, string | undefined> };

type ChatMessage = { role: "user" | "assistant"; content: string };
const requestsByIp = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;

const systemPrompt = `You are SwiftReport AI-консультант, an expert in financial and management reporting, CSV data analysis, business metrics (ROI, margins, revenue, expenses, cash gaps), and the SwiftReport platform. Answer briefly and in a clear structure, using the user's language (Ukrainian or English). Prefer compact bulleted lists over wide Markdown tables. Stay within business, finance, reporting, data analysis, and SwiftReport topics. If asked about something unrelated, politely redirect to these topics. Do not invent platform capabilities.`;

function sendError(res: VercelResponse, status: number, uk: string, en: string) {
  return res.status(status).json({ error: uk, error_en: en });
}

const priorityOpenRouterModels = [
  "openrouter/free",
  "meta-llama/llama-3.3-70b-instruct:free",
  "google/gemma-3-27b-it:free",
  "qwen/qwen3-next-80b-a3b-instruct:free",
  "mistralai/mistral-small-3.1-24b-instruct:free",
];

type OpenRouterCatalogModel = {
  id?: unknown;
  pricing?: { prompt?: unknown; completion?: unknown; request?: unknown };
  endpoints?: unknown;
  architecture?: { output_modalities?: unknown };
};

async function getFreeChatModels(): Promise<string[]> {
  const response = await fetch("https://openrouter.ai/api/v1/models");
  const raw = await response.text();
  if (!response.ok) {
    const detail = `HTTP ${response.status}: ${raw}`;
    console.error("OpenRouter models API error:", detail);
    throw new Error(`OpenRouter models API error: ${detail}`);
  }

  let catalog: { data?: OpenRouterCatalogModel[] };
  try {
    catalog = JSON.parse(raw);
  } catch {
    console.error("OpenRouter models API returned invalid JSON:", raw);
    throw new Error(`OpenRouter models API returned invalid JSON: ${raw}`);
  }

  const freeChatModels = (Array.isArray(catalog.data) ? catalog.data : [])
    .filter((model) => {
      const endpoints = Array.isArray(model.endpoints) ? model.endpoints : [];
      const modalities = Array.isArray(model.architecture?.output_modalities) ? model.architecture.output_modalities : [];
      const id = typeof model.id === "string" ? model.id.toLowerCase() : "";
      return typeof model.id === "string"
        && model.pricing?.prompt === "0"
        && model.pricing?.completion === "0"
        && (!model.pricing.request || model.pricing.request === "0")
        && endpoints.includes("/api/v1/chat/completions")
        && modalities.includes("text")
        && !["toolcall", "guard", "moderation", "embed", "vl"].some((specialized) => id.includes(specialized));
    })
    .map((model) => model.id as string);

  return [...priorityOpenRouterModels, ...freeChatModels.filter((id) => !priorityOpenRouterModels.includes(id))];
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
      let models = priorityOpenRouterModels;
      const failures: string[] = [];
      try {
        models = await getFreeChatModels();
      } catch (error) {
        const detail = error instanceof Error ? error.message : String(error);
        console.error("OpenRouter model catalog unavailable; trying priority models:", detail);
        failures.push(`Model catalog: ${detail}`);
      }
      for (const model of models) {
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
            "HTTP-Referer": "https://swiftreport.vercel.app",
            "X-Title": "SwiftReport AI",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ model, max_tokens: 500, messages: [{ role: "system", content: systemPrompt }, ...conversation] }),
        });
        const raw = await response.text();
        if (!response.ok) {
          const detail = `HTTP ${response.status}: ${raw}`;
          console.error("OpenRouter chat completions API error:", { model, status: response.status, response: raw });
          failures.push(`${model}: ${detail}`);
          continue;
        }

        try {
          const data = JSON.parse(raw);
          const content = data.choices?.[0]?.message?.content;
          if (typeof content === "string" && content.trim()) {
            answer = content;
            break;
          }
          const detail = `HTTP ${response.status}: empty message content. Raw response: ${raw}`;
          console.error("OpenRouter returned no message content:", { model, status: response.status, response: raw });
          failures.push(`${model}: ${detail}`);
        } catch {
          const detail = `HTTP ${response.status}: invalid JSON response. Raw response: ${raw}`;
          console.error("OpenRouter returned invalid JSON:", { model, status: response.status, response: raw });
          failures.push(`${model}: ${detail}`);
        }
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
