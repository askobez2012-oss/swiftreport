type Request = { method?: string; body?: unknown };
type Response = { status(code: number): Response; json(body: unknown): Response };

const prompt = "You are SwiftReport Assistant. Help with financial reporting analysis, reporting automation and savings estimates. Answer briefly in the user's language (Ukrainian or English). Avoid inventing platform features.";

async function askModel(text: string): Promise<string> {
  const router = process.env.OPENROUTER_API_KEY;
  const gemini = process.env.GEMINI_API_KEY;
  if (router) {
    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${router}`, "Content-Type": "application/json" },
        body: JSON.stringify({ model: "openrouter/free", max_tokens: 500, messages: [
          { role: "system", content: prompt }, { role: "user", content: text }
        ] }),
        signal: AbortSignal.timeout(20000),
      });
      if (response.ok) {
        const data = await response.json();
        const answer = data.choices?.[0]?.message?.content;
        if (typeof answer === "string" && answer.trim()) return answer.trim();
      }
    } catch { /* Try Gemini when available. */ }
  }
  if (gemini) {
    try {
      const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent", {
        method: "POST",
        headers: { "x-goog-api-key": gemini, "Content-Type": "application/json" },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: prompt }] },
          contents: [{ role: "user", parts: [{ text }] }], generationConfig: { maxOutputTokens: 500 } }),
        signal: AbortSignal.timeout(20000),
      });
      if (response.ok) {
        const data = await response.json();
        const answer = data.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || "").join("");
        if (answer?.trim()) return answer.trim();
      }
    } catch { /* Return the local guidance below. */ }
  }
  return /[а-яіїєґ]/i.test(text)
    ? "Я SwiftReport Assistant. Для автоматизації звітності почніть зі списку джерел даних, узгодьте KPI та налаштуйте регулярне оновлення звіту. Для обговорення підключення напишіть hello@swiftreport.com."
    : "I’m SwiftReport Assistant. To automate reporting, list your data sources, agree on KPIs and schedule regular report updates. For help with an integration, email hello@swiftreport.com.";
}

export default async function handler(req: Request, res: Response) {
  if (req.method !== "POST") return res.status(405).json({ ok: false });
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return res.status(503).json({ ok: false });
  let update: { message?: { chat?: { id?: number }; text?: string } };
  try {
    update = typeof req.body === "string" ? JSON.parse(req.body) : req.body as typeof update;
  } catch { return res.status(400).json({ ok: false }); }
  const chatId = update?.message?.chat?.id;
  const text = update?.message?.text?.trim();
  if (chatId == null || !text) return res.status(200).json({ ok: true });
  const answer = /^\/start(?:@\w+)?(?:\s|$)/i.test(text)
    ? "Вітаю! Я SwiftReport Assistant. Допоможу з аналізом звітності, розрахунком економії та зв’язком із розробником. Напишіть своє запитання або зверніться на hello@swiftreport.com."
    : await askModel(text.slice(0, 4000));
  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: answer.slice(0, 4096) }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return res.status(502).json({ ok: false });
    return res.status(200).json({ ok: true });
  } catch { return res.status(502).json({ ok: false }); }
}

