const crypto = require("crypto");

function createSecret() {
  return crypto.randomBytes(32).toString("hex");
}

function createCommitment(secret, roundId, computerMove) {
  return crypto.createHmac("sha256", secret)
    .update(`${roundId}:${computerMove}`, "utf8")
    .digest("hex");
}

function safeEqualHex(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || !/^[a-f0-9]{64}$/i.test(a) || !/^[a-f0-9]{64}$/i.test(b)) return false;
  return crypto.timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex"));
}

module.exports = { createSecret, createCommitment, safeEqualHex };
