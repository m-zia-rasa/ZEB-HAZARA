"use client";

import { createPortal } from "react-dom";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Bot, MessageCircle, RotateCcw, Send, ThumbsDown, ThumbsUp, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { usePerf } from "@/context/PerfContext";

interface Msg {
  role: "user" | "assistant";
  content: string;
  sources?: { id: string; title: string }[];
  logId?: number | null;
  vote?: 1 | -1;
  failed?: boolean;
}

const SK = "zeb-chat";

export default function ChatWidget() {
  const { t, language, dir } = useLanguage();
  const { lite } = usePerf();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    try {
      const r = sessionStorage.getItem(SK);
      if (r) setMsgs(JSON.parse(r));
    } catch {}
  }, []);
  useEffect(() => {
    try {
      sessionStorage.setItem(SK, JSON.stringify(msgs.slice(-20)));
    } catch {}
  }, [msgs]);
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight });
  }, [msgs, open]);
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);
  useEffect(() => () => abortRef.current?.abort(), []);

  const send = useCallback(
    async (raw: string) => {
      const q = raw.trim();
      if (!q || busy) return;
      const history: Msg[] = [...msgs.filter((m) => !m.failed), { role: "user", content: q }];
      setMsgs([...history, { role: "assistant", content: "" }]);
      setText("");
      setBusy(true);
      const ac = new AbortController();
      abortRef.current = ac;
      const patch = (fn: (m: Msg) => Msg) => setMsgs((all) => all.map((m, i) => (i === all.length - 1 ? fn(m) : m)));
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          signal: ac.signal,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ lang: language, messages: history.map(({ role, content }) => ({ role, content })) }),
        });
        if (!res.ok || !res.body) {
          const j = await res.json().catch(() => ({}));
          patch((m) => ({ ...m, content: j.message ?? "…", failed: true }));
          return;
        }
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        let buf = "";
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          let i: number;
          while ((i = buf.indexOf("\n")) >= 0) {
            const line = buf.slice(0, i).trim();
            buf = buf.slice(i + 1);
            if (!line) continue;
            const ev = JSON.parse(line);
            if (ev.t === "meta") patch((m) => ({ ...m, sources: ev.sources }));
            else if (ev.t === "delta") patch((m) => ({ ...m, content: m.content + ev.x }));
            else if (ev.t === "error") patch((m) => ({ ...m, failed: true }));
            else if (ev.t === "done") patch((m) => ({ ...m, logId: ev.id }));
          }
        }
      } catch (e) {
        if ((e as Error).name !== "AbortError") patch((m) => ({ ...m, content: m.content || "…", failed: true }));
      } finally {
        setBusy(false);
      }
    },
    [busy, language, msgs]
  );

  async function vote(idx: number, value: 1 | -1) {
    const m = msgs[idx];
    if (!m?.logId || m.vote) return;
    setMsgs((all) => all.map((x, i) => (i === idx ? { ...x, vote: value } : x)));
    fetch("/api/chat/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: m.logId, value }) }).catch(() => {});
  }

  function reset() {
    abortRef.current?.abort();
    setMsgs([]);
    setBusy(false);
  }

  const last = msgs[msgs.length - 1];
  const waiting = busy && last?.role === "assistant" && !last.content;

  if (typeof document === "undefined") return null;
  return createPortal(
    <div dir={dir}>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={t.chat.open}
          title={t.chat.open}
          className={`fixed bottom-4 end-4 z-[70] w-14 h-14 rounded-full grid place-items-center bg-gradient-to-br from-gold to-goldsoft text-bg shadow-lg shadow-black/40 border border-goldsoft/60 hover:scale-105 transition-transform ${lite ? "" : "animate-[chatpulse_3.5s_ease-in-out_infinite]"}`}
        >
          <MessageCircle size={24} />
        </button>
      )}

      {open && (
        <section
          role="dialog"
          aria-label={t.chat.title}
          className="fixed z-[70] bottom-0 end-0 sm:bottom-4 sm:end-4 w-full sm:w-[390px] h-[85dvh] sm:h-[600px] max-h-[100dvh] flex flex-col bg-bg border border-gold/50 sm:rounded-sm shadow-2xl shadow-black/60 animate-[fadein_.25s_ease]"
        >
          <header className="flex items-center gap-3 px-4 py-3 border-b border-gold/30 bg-bg2/70">
            <span className="w-9 h-9 rounded-full grid place-items-center bg-gold/15 border border-gold/50 text-goldsoft"><Bot size={18} /></span>
            <div className="min-w-0 flex-1">
              <h2 className="font-extrabold text-sm leading-tight gold-text w-fit">{t.chat.title}</h2>
              <p className="text-[11px] text-mute truncate">{t.chat.subtitle}</p>
            </div>
            <button type="button" onClick={reset} aria-label={t.chat.clear} title={t.chat.clear} className="w-8 h-8 grid place-items-center rounded-full text-mute hover:text-fg"><RotateCcw size={15} /></button>
            <button type="button" onClick={() => setOpen(false)} aria-label={t.chat.close} className="w-8 h-8 grid place-items-center rounded-full text-mute hover:text-fg"><X size={17} /></button>
          </header>

          <div ref={bodyRef} dir="ltr" className="flex-1 overflow-y-auto px-4 py-4 space-y-4" aria-live="polite">
            <div dir={dir} className="mr-auto max-w-[88%] rounded-sm border border-line bg-bg2/60 px-3.5 py-2.5 text-sm leading-7">{t.chat.hello}</div>
            {msgs.length === 0 && (
              <div dir={dir} className="flex flex-wrap gap-2">
                {t.chat.suggestions.map((s) => (
                  <button key={s} type="button" onClick={() => send(s)} className="text-xs font-semibold px-3 py-1.5 rounded-full border border-gold/50 text-goldsoft hover:bg-gold/10 transition-colors text-start">{s}</button>
                ))}
              </div>
            )}
            {msgs.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="flex justify-end">
                  <div className="max-w-[88%] rounded-sm bg-gold text-bg px-3.5 py-2.5 text-sm leading-7 whitespace-pre-wrap" dir="auto">{m.content}</div>
                </div>
              ) : (
                <div key={i} className="mr-auto max-w-[92%]" dir={dir}>
                  <div className={`rounded-sm border px-3.5 py-2.5 text-sm leading-7 whitespace-pre-wrap ${m.failed ? "border-crimson/60 bg-crimson/10" : "border-line bg-bg2/60"}`} dir="auto">
                    {m.content || (i === msgs.length - 1 && waiting ? <Dots lite={lite} /> : null)}
                  </div>
                  {!!m.sources?.length && m.content && (
                    <p className="mt-1.5 text-[11px] text-mute leading-5">
                      {t.chat.sources}: {m.sources.map((s, k) => <span key={s.id} className="me-2 whitespace-nowrap">[{k + 1}] {s.title}</span>)}
                    </p>
                  )}
                  {m.logId && !busy && (
                    <div className="mt-1.5 flex items-center gap-2 text-[11px] text-mute">
                      {m.vote ? (
                        <span>{t.chat.thanks}</span>
                      ) : (
                        <>
                          <button type="button" onClick={() => vote(i, 1)} aria-label={t.chat.helpful} title={t.chat.helpful} className="p-1 hover:text-goldsoft"><ThumbsUp size={14} /></button>
                          <button type="button" onClick={() => vote(i, -1)} aria-label={t.chat.notHelpful} title={t.chat.notHelpful} className="p-1 hover:text-crimson"><ThumbsDown size={14} /></button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(text);
            }}
            className="border-t border-gold/30 p-3 bg-bg2/50"
          >
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send(text);
                  }
                }}
                rows={1}
                maxLength={500}
                dir="auto"
                placeholder={t.chat.placeholder}
                aria-label={t.chat.placeholder}
                className="flex-1 resize-none max-h-28 bg-bg border border-line focus:border-gold outline-none rounded-sm px-3 py-2.5 text-sm text-fg placeholder:text-mute/60"
              />
              <button type="submit" disabled={busy || !text.trim()} aria-label={t.chat.send} className="w-11 h-11 shrink-0 grid place-items-center rounded-sm bg-gold text-bg disabled:opacity-40 transition-opacity">
                <Send size={17} className="rtl:-scale-x-100" />
              </button>
            </div>
            <p className="mt-2 text-[10px] text-mute/80 leading-4">{t.chat.demoNote}</p>
          </form>
        </section>
      )}
    </div>,
    document.body
  );
}

function Dots({ lite }: { lite: boolean }) {
  return (
    <span className="inline-flex gap-1 items-center h-5" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <span key={i} className={`w-1.5 h-1.5 rounded-full bg-goldsoft ${lite ? "" : "animate-pulse"}`} style={{ animationDelay: `${i * 0.2}s` }} />
      ))}
    </span>
  );
}
