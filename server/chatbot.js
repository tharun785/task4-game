const { getResult } = require("./game");

function answerQuestion(question, moves) {
  const q = String(question || "").trim();
  if (!q) return "Ask me about the moves, winning rules, or strategy.";
  const lower = q.toLowerCase();
  const findMove = (name) => moves.findIndex((m) => m.toLowerCase() === name.toLowerCase());
  const quoted = q.match(/["“']([^"”']+)["”']/);
  let target = quoted ? quoted[1] : null;

  if (!target) {
    target = moves.find((m) => new RegExp(`\\b${m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(q));
  }

  if (/strategy|best strategy|optimal|chance|probability/i.test(lower)) {
    return `With a fair random computer, every move has the same expected outcome. There is no guaranteed winning choice. Choose randomly to avoid being predictable. With ${moves.length} moves, each move beats ${(moves.length - 1) / 2}, loses to ${(moves.length - 1) / 2}, and draws against itself.`;
  }

  if (target && findMove(target) !== -1) {
    const index = findMove(target);
    const beats = [];
    const losesTo = [];
    moves.forEach((move, i) => {
      if (i !== index && getResult(index, i, moves.length) === "WIN") beats.push(move);
      if (i !== index && getResult(i, index, moves.length) === "WIN") losesTo.push(move);
    });
    if (/what beats|beats? against|defeat|counter|win against|beat/i.test(lower)) {
      return `${beats.join(", ")} ${beats.length === 1 ? "beats" : "beat"} ${moves[index]}.`;
    }
    if (/what does|which.*beat|wins against|lose to|loses to/i.test(lower)) {
      return `${moves[index]} beats: ${beats.join(", ")}. ${moves[index]} loses to: ${losesTo.join(", ")}.`;
    }
    return `For ${moves[index]}: it beats ${beats.join(", ")} and loses to ${losesTo.join(", ")}.`;
  }

  const comparison = q.match(/does\s+(.+?)\s+beat\s+(.+?)\??$/i) || q.match(/(.+?)\s+beats?\s+(.+?)\??$/i);
  if (comparison) {
    const a = findMove(comparison[1].trim());
    const b = findMove(comparison[2].trim());
    if (a !== -1 && b !== -1) {
      const result = getResult(a, b, moves.length);
      return result === "WIN" ? `Yes. ${moves[a]} beats ${moves[b]}.` :
        result === "DRAW" ? `${moves[a]} and ${moves[b]} are the same move, so it is a draw.` :
        `No. ${moves[a]} does not beat ${moves[b]}; ${moves[b]} beats ${moves[a]}.`;
    }
  }

  return `I can explain this ${moves.length}-move game. Try asking “What beats ${moves[0]}?”, “Does ${moves[1]} beat ${moves[0]}?” or “What is the best strategy?”`;
}

module.exports = { answerQuestion };
