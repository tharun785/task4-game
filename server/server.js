require("dotenv").config();
const express = require("express");
const cors = require("cors");
const crypto = require("crypto");
const { validateMoves, getResult } = require("./game");
const { createSecret, createCommitment } = require("./fairness");
const { answerQuestion } = require("./chatbot");

const app = express();
const PORT = process.env.PORT || 5000;
app.use(express.json({ limit: "100kb" }));

const allowed = (process.env.CLIENT_ORIGIN || "http://localhost:5173").split(",").map((x) => x.trim());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowed.includes("*") || allowed.includes(origin)) return callback(null, true);
    return callback(new Error("Origin is not allowed by CORS."));
  }
}));

const rounds = new Map();
const ROUND_TTL = 30 * 60 * 1000;
setInterval(() => {
  const now = Date.now();
  for (const [id, round] of rounds) if (now - round.createdAt > ROUND_TTL) rounds.delete(id);
}, 5 * 60 * 1000).unref();

app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "RPS Arena API" }));

app.post("/api/game/start", (req, res) => {
  try {
    const moves = validateMoves(req.body.moves);
    const computerIndex = crypto.randomInt(0, moves.length);
    const roundId = crypto.randomUUID();
    const secret = createSecret();
    const computerMove = moves[computerIndex];
    const commitment = createCommitment(secret, roundId, computerMove);
    rounds.set(roundId, { moves, computerIndex, computerMove, secret, commitment, createdAt: Date.now(), finished: false });
    res.json({ roundId, commitment, algorithm: "HMAC-SHA256", message: "Computer move committed. Choose your move." });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post("/api/game/finish", (req, res) => {
  const { roundId, playerMove } = req.body || {};
  const round = rounds.get(roundId);
  if (!round) return res.status(404).json({ error: "Round not found or expired. Start a new round." });
  if (round.finished) return res.status(409).json({ error: "This round has already been completed." });
  const playerIndex = round.moves.findIndex((m) => m === playerMove);
  if (playerIndex === -1) return res.status(400).json({ error: "Please select a valid move from this round's move list." });

  round.finished = true;
  const result = getResult(playerIndex, round.computerIndex, round.moves.length);
  res.json({
    roundId,
    playerMove,
    computerMove: round.computerMove,
    result,
    commitment: round.commitment,
    secret: round.secret,
    algorithm: "HMAC-SHA256",
    moves: round.moves
  });
  rounds.delete(roundId);
});

app.post("/api/chat", (req, res) => {
  try {
    const moves = validateMoves(req.body.moves);
    res.json({ answer: answerQuestion(req.body.question, moves) });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.use((err, _req, res, _next) => {
  res.status(500).json({ error: err.message || "Internal server error" });
});

app.listen(PORT, () => console.log(`RPS Arena API running on http://localhost:${PORT}`));
