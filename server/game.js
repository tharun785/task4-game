const MIN_MOVES = 3;
const MAX_MOVES = 101;

function validateMoves(moves) {
  if (!Array.isArray(moves) || moves.length < MIN_MOVES || moves.length > MAX_MOVES || moves.length % 2 === 0) {
    throw new Error(`Moves must be an odd-sized array between ${MIN_MOVES} and ${MAX_MOVES}.`);
  }
  const cleaned = moves.map((move) => String(move ?? "").trim());
  if (cleaned.some((move) => !move || move.length > 30)) {
    throw new Error("Every move needs a name between 1 and 30 characters.");
  }
  if (new Set(cleaned.map((m) => m.toLowerCase())).size !== cleaned.length) {
    throw new Error("Move names must be unique.");
  }
  return cleaned;
}

// In circular order, move i beats the next half of the circle.
function getResult(playerIndex, computerIndex, moveCount) {
  if (!Number.isInteger(playerIndex) || !Number.isInteger(computerIndex) ||
      playerIndex < 0 || computerIndex < 0 || playerIndex >= moveCount || computerIndex >= moveCount) {
    throw new Error("Invalid move index.");
  }
  if (playerIndex === computerIndex) return "DRAW";
  const difference = (playerIndex - computerIndex + moveCount) % moveCount;
  return difference <= (moveCount - 1) / 2 ? "WIN" : "LOSE";
}

module.exports = { validateMoves, getResult, MIN_MOVES, MAX_MOVES };
