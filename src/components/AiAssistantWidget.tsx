import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Bot, LoaderCircle, MessageCircle, Send, Trash2, X } from "lucide-react";
import { usePreferences } from "../preferences";

type Message = { role: "user" | "assistant"; content: string };
const starts = ["Як підготувати CSV-файл для аналізу в SwiftReport?", "Як розрахувати маржинальність та окупність звітів?", "Які показники варто включити у щотижневий звіт керівника?"];

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const tokens = /(`[^`]+`|\*\*[^*]+\*\*|__[^_]+__)/g;
  const result: ReactNode[] = [];
  let cursor = 0;
  let tokenIndex = 0;
  for (const match of text.matchAll(tokens)) {
    const index = match.index ?? 0;
    if (index > cursor) result.push(text.slice(cursor, index));
    const token = match[0];
    const key = `${keyPrefix}-${tokenIndex++}`;
    if (token.startsWith("`")) result.push(<code key={key}>{token.slice(1, -1)}</code>);
    else result.push(<strong key={key}>{token.slice(2, -2)}</strong>);
    cursor = index + token.length;
  }
  if (cursor < text.length) result.push(text.slice(cursor));
  return result;
}

function tableCells(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  const cells: string[] = [];
  let cell = "";
  let escaped = false;
  for (const character of trimmed) {
    if (character === "|" && !escaped) {
      cells.push(cell.trim());
      cell = "";
    } else {
      cell += character;
    }
    escaped = character === "\\" && !escaped;
    if (character !== "\\") escaped = false;
  }
  cells.push(cell.trim());
  return cells;
}

function isTableDivider(line: string): boolean {
  const cells = tableCells(line);
  return line.includes("|") && cells.length > 1 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
}

function MarkdownContent({ content }: { content: string }) {
  const lines = content.replace(/\r\n?/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index].trim();
    if (!line) { index++; continue; }

    const heading = line.match(/^(#{1,6})\s+(.+?)\s*#*$/);
    if (heading) {
      const text = renderInline(heading[2], `h${index}`);
      const key = `heading-${index++}`;
      switch (heading[1].length) {
        case 1: blocks.push(<h1 key={key}>{text}</h1>); break;
        case 2: blocks.push(<h2 key={key}>{text}</h2>); break;
        case 3: blocks.push(<h3 key={key}>{text}</h3>); break;
        case 4: blocks.push(<h4 key={key}>{text}</h4>); break;
        case 5: blocks.push(<h5 key={key}>{text}</h5>); break;
        default: blocks.push(<h6 key={key}>{text}</h6>);
      }
      continue;
    }

    if (index + 1 < lines.length && line.includes("|") && isTableDivider(lines[index + 1])) {
      const headers = tableCells(line);
      index += 2;
      const rows: string[][] = [];
      while (index < lines.length && lines[index].includes("|") && lines[index].trim()) rows.push(tableCells(lines[index++]));
      blocks.push(
        <div className="ai-markdown-table-wrap" key={`table-${index}`} role="region" aria-label="Scrollable response table" tabIndex={0}>
          <table className="ai-markdown-table">
            <thead><tr>{headers.map((cell, cellIndex) => <th key={cellIndex}>{renderInline(cell, `th-${index}-${cellIndex}`)}</th>)}</tr></thead>
            <tbody>{rows.map((row, rowIndex) => <tr key={rowIndex}>{headers.map((_, cellIndex) => <td key={cellIndex}>{renderInline(row[cellIndex] ?? "", `td-${index}-${rowIndex}-${cellIndex}`)}</td>)}</tr>)}</tbody>
          </table>
        </div>,
      );
      continue;
    }

    const bullet = line.match(/^[-*+]\s+(.+)$/);
    const numbered = line.match(/^\d+[.)]\s+(.+)$/);
    if (bullet || numbered) {
      const ordered = Boolean(numbered);
      const items: string[] = [];
      while (index < lines.length) {
        const item = lines[index].trim().match(ordered ? /^\d+[.)]\s+(.+)$/ : /^[-*+]\s+(.+)$/);
        if (!item) break;
        items.push(item[1]);
        index++;
      }
      const key = `list-${index}`;
      if (ordered) blocks.push(<ol key={key}>{items.map((item, itemIndex) => <li key={itemIndex}>{renderInline(item, `${key}-${itemIndex}`)}</li>)}</ol>);
      else blocks.push(<ul key={key}>{items.map((item, itemIndex) => <li key={itemIndex}>{renderInline(item, `${key}-${itemIndex}`)}</li>)}</ul>);
      continue;
    }

    const paragraph: string[] = [];
    while (index < lines.length && lines[index].trim()) {
      if (/^#{1,6}\s+/.test(lines[index].trim()) || /^[-*+]\s+/.test(lines[index].trim()) || /^\d+[.)]\s+/.test(lines[index].trim())) break;
      if (index + 1 < lines.length && lines[index].includes("|") && isTableDivider(lines[index + 1])) break;
      paragraph.push(lines[index].trim());
      index++;
    }
    if (paragraph.length) blocks.push(<p key={`paragraph-${index}`}>{renderInline(paragraph.join(" "), `p-${index}`)}</p>);
    else index++;
  }

  return <div className="ai-markdown-content">{blocks}</div>;
}

export function AiAssistantWidget() {
  const { language } = usePreferences();
  const en = language === "en";
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [sentCount, setSentCount] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const copy = {
    title: "SwiftReport AI", subtitle: en ? "Finance and reporting assistant" : "Фінансовий консультант і аналітик звітності",
    placeholder: en ? "Ask about reports or business metrics…" : "Запитайте про звітність або бізнес-метрики…",
    thinking: en ? "AI is thinking…" : "ШІ аналізує запит…", limit: en ? "Session limit reached (10 messages). Clear the chat to start again." : "Досягнуто ліміт сесії (10 повідомлень). Очистьте діалог, щоб почати знову.",
    network: en ? "Network error. Check your connection and retry." : "Помилка мережі. Перевірте з’єднання та повторіть запит.",
    server: en ? "The server could not process the request. Please retry." : "Помилка сервера. Повторіть запит.",
    rate: en ? "Request limit reached. Please wait and retry." : "Перевищено ліміт запитів. Зачекайте й повторіть.",
  };
  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }, [messages, pending, open]);

  async function send(text = input) {
    const content = text.trim();
    if (!content || pending || sentCount >= 10) return;
    const next: Message[] = [...messages, { role: "user", content }];
    setMessages(next); setInput(""); setPending(true); setError(""); setSentCount((count) => count + 1);
    try {
      const response = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: next }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) { setError(response.status === 429 ? copy.rate : response.status >= 500 ? copy.server : (en ? data.error_en : data.error) || copy.server); return; }
      setMessages([...next, { role: "assistant", content: data.message }]);
    } catch { setError(copy.network); } finally { setPending(false); }
  }

  async function retryLast() {
    if (pending || !messages.length) return;
    setPending(true); setError("");
    try {
      const response = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) { setError(response.status === 429 ? copy.rate : response.status >= 500 ? copy.server : (en ? data.error_en : data.error) || copy.server); return; }
      setMessages([...messages, { role: "assistant", content: data.message }]);
    } catch { setError(copy.network); } finally { setPending(false); }
  }

  const submit = (event: FormEvent) => { event.preventDefault(); void send(); };
  const clear = () => { setMessages([]); setInput(""); setError(""); setSentCount(0); };
  return <>
    {open && <section className="ai-chat-panel" role="dialog" aria-modal="false" aria-label={copy.title}>
      <header className="ai-chat-header"><div className="ai-chat-avatar"><Bot size={21}/></div><div className="min-w-0 flex-1"><strong>{copy.title}</strong><p>{copy.subtitle}</p></div><button className="ai-icon-button" onClick={clear} aria-label={en ? "Clear conversation" : "Очистити діалог"} title={en ? "Clear conversation" : "Очистити діалог"}><Trash2 size={17}/></button><button className="ai-icon-button" onClick={() => setOpen(false)} aria-label={en ? "Close chat" : "Закрити чат"}><X size={19}/></button></header>
      <div ref={scrollRef} className="ai-chat-messages" aria-live="polite">
        {!messages.length && <div className="ai-welcome"><span className="ai-welcome-icon"><Bot size={23}/></span><h3>{en ? "How can I help?" : "Чим можу допомогти?"}</h3><p>{en ? "Choose a prompt or ask your own question." : "Оберіть запит або напишіть своє питання."}</p><div className="ai-starters">{starts.map((item) => <button key={item} onClick={() => void send(en ? ({ [starts[0]]: "How do I prepare a CSV file for analysis in SwiftReport?", [starts[1]]: "How do I calculate margins and report ROI?", [starts[2]]: "Which metrics should be included in a weekly executive report?" } as Record<string,string>)[item] : item)} disabled={pending || sentCount >= 10}>{en ? ({ [starts[0]]: "How do I prepare a CSV file for analysis in SwiftReport?", [starts[1]]: "How do I calculate margins and report ROI?", [starts[2]]: "Which metrics should be included in a weekly executive report?" } as Record<string,string>)[item] : item}</button>)}</div></div>}
        {messages.map((message, index) => <div key={`${index}-${message.role}`} className={`ai-bubble ${message.role === "user" ? "ai-bubble-user" : "ai-bubble-assistant"}`}>{message.role === "assistant" ? <MarkdownContent content={message.content}/> : message.content}</div>)}
        {pending && <div className="ai-thinking"><LoaderCircle size={16} className="ai-spin"/>{copy.thinking}</div>}
        {error && <div className="ai-error" role="alert"><span>{error}</span><button onClick={() => void retryLast()} disabled={pending}>{en ? "Retry" : "Повторити"}</button></div>}
        {sentCount >= 10 && <p className="ai-session-limit">{copy.limit}</p>}
      </div>
      <form className="ai-chat-form" onSubmit={submit}><div className="ai-input-wrap"><textarea value={input} onChange={(e) => setInput(e.target.value.slice(0, 600))} maxLength={600} rows={2} placeholder={copy.placeholder} aria-label={copy.placeholder} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(); } }}/><span>{input.length}/600</span></div><button className="ai-send-button" type="submit" disabled={pending || !input.trim() || sentCount >= 10} aria-label={en ? "Send" : "Надіслати"}><Send size={18}/></button></form>
    </section>}
    <button className={`ai-chat-toggle${open ? " ai-chat-toggle-open" : ""}`} onClick={() => setOpen((value) => !value)} aria-label={open ? (en ? "Close AI chat" : "Закрити чат ШІ") : (en ? "Open AI chat" : "Відкрити чат ШІ")} title="SwiftReport AI">{open ? <X size={23}/> : <><MessageCircle size={21}/><span>{en ? "Ask AI" : "Запитати ШІ"}</span></>}</button>
  </>;
}
