import React, { useState } from "react";
import { Bot, Send, Sparkles, X } from "lucide-react";
import { api } from "../api";

export default function ChatBot({ moves }) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState([{ role: "bot", text: "Hey! Ask me how the move rules work, what beats a move, or for strategy tips." }]);

  async function send(text = question) {
    const value = text.trim();
    if (!value || busy) return;
    setMessages((old) => [...old, { role: "user", text: value }]);
    setQuestion(""); setBusy(true);
    try {
      const data = await api.chat(value, moves);
      setMessages((old) => [...old, { role: "bot", text: data.answer }]);
    } catch (error) {
      setMessages((old) => [...old, { role: "bot", text: error.message }]);
    } finally { setBusy(false); }
  }

  return <>
    <button className="chat-launcher" onClick={() => setOpen(!open)} aria-label="Open game assistant">
      {open ? <X/> : <Bot/>}
    </button>
    {open && <section className="chat-panel">
      <header className="chat-header"><div className="d-flex align-items-center gap-2"><span className="chat-avatar"><Sparkles size={17}/></span><div><strong>Game Guide</strong><small>Rules assistant</small></div></div><button className="icon-button" onClick={() => setOpen(false)}><X size={18}/></button></header>
      <div className="chat-messages">
        {messages.map((m, i) => <div key={i} className={`chat-bubble ${m.role}`}>{m.text}</div>)}
        {busy && <div className="chat-bubble bot">Thinking…</div>}
      </div>
      <div className="chat-suggestions"><button onClick={() => send(`What beats ${moves[0]}?`)}>What beats {moves[0]}?</button><button onClick={() => send("What is the best strategy?")}>Best strategy?</button></div>
      <form className="chat-input" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ask about the rules…" />
        <button disabled={!question.trim() || busy}><Send size={17}/></button>
      </form>
    </section>}
  </>;
}
