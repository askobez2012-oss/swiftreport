import { randomUUID } from "node:crypto";

type Request = { method?: string; body?: unknown };
type Response = { status(code: number): Response; json(body: unknown): Response };

export default async function handler(req: Request, res: Response) {
  if (req.method !== "POST") return res.status(405).json({ ok: false });
  let body: Record<string, unknown>;
  try {
    body = typeof req.body === "string" ? JSON.parse(req.body) : req.body as Record<string, unknown>;
  } catch { return res.status(400).json({ ok: false }); }
  if (!body || typeof body !== "object") return res.status(400).json({ ok: false });
  const field = (key: string, max = 500) => typeof body[key] === "string" ? (body[key] as string).trim().slice(0, max) : "";
  const name = field("name", 120);
  const contact = field("contact", 200) || field("email", 200);
  if (name.length < 2 || !contact) return res.status(400).json({ ok: false });
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return res.status(503).json({ ok: false });
  const requestId = `SR-${randomUUID().slice(0, 8).toUpperCase()}`;
  const calculator = body.calculator && typeof body.calculator === "object"
    ? body.calculator as Record<string, unknown> : {};
  const number = (key: string) => typeof calculator[key] === "number" && Number.isFinite(calculator[key]) ? String(calculator[key]) : "—";
  const lines = [
    "📩 Нова заявка SwiftReport", `Номер: ${requestId}`, `Ім’я: ${name}`,
    `Контакт: ${contact}`, field("company") && `Компанія: ${field("company")}`,
    field("service") && `Напрямок: ${field("service")}`,
    field("message", 1500) && `Коментар: ${field("message", 1500)}`,
    field("comment", 1500) && `Коментар: ${field("comment", 1500)}`,
    Object.keys(calculator).length > 0 && `Калькулятор: ${number("reports")} звітів/міс., ${number("hours")} год/звіт, €${number("hourlyRate")}/год`,
  ].filter(Boolean);
  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: lines.join("\n").slice(0, 4096) }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) return res.status(502).json({ ok: false });
    return res.status(201).json({ ok: true, requestId, service: field("service") });
  } catch { return res.status(502).json({ ok: false }); }
}

