import React, { useEffect, useState } from "react";
import { Check, ChevronRight, CircleHelp, Copy, Gamepad2, RotateCcw, Settings2, ShieldCheck, Sparkles } from "lucide-react";
import Settings from "./components/Settings";
import ChatBot from "./components/ChatBot";
import { api } from "./api";
import { verifyCommitment } from "./gameRules";

const DEFAULT_MOVES = ["Rock", "Paper", "Scissors"];
const EMOJI = { Rock: "🪨", Paper: "📄", Scissors: "✂️" };
const RANDOM_EMOJI = ["🔥", "⚡", "☄️", "🌊", "🛡️", "❄️", "🌪️", "✦", "🧿", "🐉"];

function iconFor(move, index) { return EMOJI[move] || RANDOM_EMOJI[index % RANDOM_EMOJI.length]; }

export default function App() {
  const [moves, setMoves] = useState(DEFAULT_MOVES);
  const [view, setView] = useState("game");
  const [round, setRound] = useState(null);
  const [result, setResult] = useState(null);
  const [selected, setSelected] = useState("");
  const [verification, setVerification] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => { startRound(); }, []);

  async function startRound() {
    setBusy(true); setError(""); setResult(null); setSelected(""); setVerification(null); setRound(null);
    try { setRound(await api.start(moves)); }
    catch (e) { setError(`${e.message}. Make sure the backend is running.`); }
    finally { setBusy(false); }
  }

  async function chooseMove(move) {
    if (!round || busy || result) return;
    setSelected(move); setBusy(true); setError("");
    try {
      const data = await api.finish(round.roundId, move);
      setResult(data);
      const check = await verifyCommitment(data.secret, data.roundId, data.computerMove, data.commitment);
      setVerification(check);
    } catch (e) { setError(e.message); setSelected(""); }
    finally { setBusy(false); }
  }

  function saveMoves(nextMoves) {
    setMoves(nextMoves); setView("game"); setRound(null); setResult(null); setSelected("");
    setTimeout(() => startRoundWith(nextMoves), 0);
  }
  async function startRoundWith(nextMoves) {
    setBusy(true); setError("");
    try { setRound(await api.start(nextMoves)); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  async function copyCommitment() {
    if (!round?.commitment) return;
    try { await navigator.clipboard.writeText(round.commitment); setCopied(true); setTimeout(() => setCopied(false), 1600); }
    catch { setError("Clipboard access unavailable. You can select and copy the commitment manually."); }
  }

  if (view === "settings") return <Settings moves={moves} onSave={saveMoves} onBack={() => setView("game")}/>;

  const isWin = result?.result === "WIN";
  const resultTitle = result ? (isWin ? "You win!" : result.result === "LOSE" ? "Computer wins" : "It's a draw") : "";
  return <main className="app-shell">
    <nav className="navbar-game">
      <a className="brand" href="#" onClick={(e) => e.preventDefault()}><span className="brand-mark"><Gamepad2 size={21}/></span> RPS<span>ARENA</span></a>
      <div className="nav-right"><span className="live-indicator"><i/> LIVE GAME</span><button className="settings-button" onClick={() => setView("settings")}><Settings2 size={17}/> Settings</button></div>
    </nav>

    <section className="hero">
      <div className="hero-tag"><Sparkles size={14}/> THE CLASSIC, REIMAGINED</div>
      <h1>Play fair.<br/><span>Play smart.</span></h1>
      <p>A battle of choices, chance, and a little bit of strategy.</p>
      <div className="hero-stats"><div><strong>{moves.length}</strong><small>ARENA MOVES</small></div><div className="stat-divider"/><div><strong>50/50</strong><small>FAIR PLAY</small></div><div className="stat-divider"/><div><strong>∞</strong><small>POSSIBILITIES</small></div></div>
    </section>

    <section className="game-board">
      <div className="board-heading"><div><span className="section-kicker">ROUND IN PROGRESS</span><h2>Make your move</h2></div><span className="round-chip"><span/> ROUND {result ? "COMPLETE" : round ? "READY" : "PREPARING"}</span></div>
      <div className="commitment-strip">
        <div className="commit-icon"><ShieldCheck size={20}/></div>
        <div className="commit-copy"><strong>Computer move committed</strong><small>{round ? "Sealed with HMAC-SHA256 before your choice." : "Generating a secure commitment…"}</small></div>
        <div className="commit-hash">{round ? `${round.commitment.slice(0, 18)}…` : "Waiting…"}</div>
        <button className="copy-button" onClick={copyCommitment} disabled={!round} title="Copy HMAC commitment">{copied ? <Check size={16}/> : <Copy size={16}/>}</button>
      </div>

      <div className={`move-grid count-${Math.min(moves.length, 5)}`}>
        {moves.map((move, i) => <button key={move} className={`move-card ${selected === move ? "chosen" : ""} ${result && selected !== move ? "dimmed" : ""}`} disabled={!round || busy || !!result} onClick={() => chooseMove(move)}>
          <span className="move-emoji">{iconFor(move, i)}</span><strong>{move}</strong><small>{selected === move && busy ? "SELECTED" : "CHOOSE MOVE"}</small>
        </button>)}
      </div>
      {moves.length > 5 && <p className="more-moves-note">All {moves.length} moves are available. Scroll the arena to explore.</p>}
      {error && <div className="alert alert-danger mt-3 mb-0">{error}</div>}
      {busy && !result && <div className="thinking-line"><span className="spinner-border spinner-border-sm"/> {selected ? "Revealing the computer's move…" : "Preparing a fair round…"}</div>}

      {result && <section className="result-panel">
        <div className={`result-banner ${result.result.toLowerCase()}`}><span>{result.result === "WIN" ? "🏆" : result.result === "LOSE" ? "🤖" : "🤝"}</span><div><small>ROUND RESULT</small><h3>{resultTitle}</h3></div></div>
        <div className="versus-row">
          <div className="versus-player"><small>YOU PICKED</small><span>{iconFor(result.playerMove, moves.indexOf(result.playerMove))}</span><strong>{result.playerMove}</strong></div>
          <div className="versus">VS</div>
          <div className="versus-player"><small>COMPUTER PICKED</small><span>{iconFor(result.computerMove, moves.indexOf(result.computerMove))}</span><strong>{result.computerMove}</strong></div>
        </div>
        <div className={`verify-box ${verification?.valid ? "verified" : "unverified"}`}>
          <div className="verify-top"><ShieldCheck size={19}/><strong>{verification ? (verification.valid ? "Fairness verified" : "Verification failed") : "Verifying fairness…"}</strong><span>{verification ? (verification.valid ? "MATCH" : "MISMATCH") : "CHECKING"}</span></div>
          <p>The computer's move was committed before you selected. Your browser independently recalculated the HMAC-SHA256 hash.</p>
          <details><summary>View verification details</summary><div className="hash-detail"><small>ORIGINAL COMMITMENT</small><code>{result.commitment}</code><small>REVEALED SECRET</small><code>{result.secret}</code><small>RECALCULATED HMAC</small><code>{verification?.actual || "Calculating…"}</code></div></details>
        </div>
        <button className="btn-primary-game play-again" onClick={startRound} disabled={busy}><RotateCcw size={17}/> Play another round <ChevronRight size={17}/></button>
      </section>}

      {!result && <div className="fair-play-note"><ShieldCheck size={15}/> Your opponent's move is locked in before you choose.</div>}
    </section>

    <footer className="page-footer"><span>© 2026 RPS ARENA</span><span>BUILT FOR FAIR PLAY <span className="footer-dot">•</span> NO SIGN-UP REQUIRED</span></footer>
    <ChatBot moves={moves}/>
  </main>;
}
