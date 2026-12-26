export function getResult(playerMove, computerMove, moves) {
  const playerIndex = moves.indexOf(playerMove);
  const computerIndex = moves.indexOf(computerMove);
  if (playerIndex === computerIndex) return "DRAW";
  const diff = (playerIndex - computerIndex + moves.length) % moves.length;
  return diff <= (moves.length - 1) / 2 ? "WIN" : "LOSE";
}

export async function verifyCommitment(secret, roundId, computerMove, expected) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(`${roundId}:${computerMove}`));
  const actual = Array.from(new Uint8Array(signature), (b) => b.toString(16).padStart(2, "0")).join("");
  return { valid: actual.toLowerCase() === expected.toLowerCase(), actual };
}
