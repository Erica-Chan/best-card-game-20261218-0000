// Moss the Rival: a readable opponent. Its hand is face-up and its intent is
// announced, so every Moss turn can be read and countered: it chases foxfire
// chains, removes guards that block lethal, heals when hurt, and guards when
// your board threatens its life. Deterministic given the match rng.
import { canPlay, strikeTarget } from "./state.js";

function scorePlay(S, handIndex, slot) {
  const moss = S.rival;
  const card = moss.hand[handIndex];
  if (!card || moss.board[slot]) return -Infinity;
  let score = card.power * 2 + card.health + card.cost;
  // Feed its own foxfire chain.
  if (S.flame.owner === "rival" && S.flame.suit === card.suit) {
    score += 6 + S.flame.chain * 3;
  }
  const target = strikeTarget(S, "rival", slot);
  if (target.kind === "life") {
    score += card.power * 3;
    if (card.power >= S.you.life) score += 1000; // lethal
  } else {
    const defender = S.you.board[target.slot];
    if (card.power >= defender.health) score += 8 + defender.power * 2; // clean kill
    if (defender.ability === "guard") score += 5; // open the road to your life
    if (card.ability === "pierce" && card.power > defender.health) score += 6;
  }
  const ab = card.ability || "";
  if (ab === "guard" && S.you.board.some((b) => b && b.power >= 4)) score += 7;
  if (ab.startsWith("heal") && moss.life <= 10) score += 9;
  if (ab.startsWith("splash")) score += S.you.board.filter(Boolean).length * 4;
  if (ab.startsWith("draw")) score += 4;
  // Prefer slots facing empty lanes for face damage.
  if (!S.you.board[slot]) score += 3;
  return score;
}

// The single best play Moss can make right now, or null to pass.
export function chooseRivalPlay(S) {
  let best = null;
  for (let i = 0; i < S.rival.hand.length; i++) {
    if (!canPlay(S, "rival", i).ok) continue;
    for (let slot = 0; slot < 3; slot++) {
      const score = scorePlay(S, i, slot);
      if (!best || score > best.score) best = { handIndex: i, slot, score };
    }
  }
  return best;
}

// One honest line about what Moss wants next, shown above its hand.
export function rivalIntent(S) {
  const moss = S.rival;
  const playable = moss.hand.filter((c) => c.cost <= moss.energy);
  if (S.mode === "win" || S.mode === "loss") return "";
  if (playable.some((c) => c.power >= S.you.life && !S.you.board.some((b) => b && b.ability === "guard"))) {
    return "MOSS SMELLS LETHAL — guard up or heal!";
  }
  const suits = {};
  for (const c of moss.hand) suits[c.suit] = (suits[c.suit] || 0) + 1;
  const chainSuit = Object.entries(suits).find(([, n]) => n >= 3);
  if (chainSuit) return `Moss is hoarding ${chainSuit[0].toUpperCase()} — expect a foxfire chain.`;
  if (moss.life <= 8 && playable.some((c) => (c.ability || "").startsWith("heal"))) {
    return "Moss is hurt and holding a healer.";
  }
  if (S.you.board.some((b) => b && b.ability === "guard")) {
    return "Your GUARD blocks Moss — it will hunt the guard first.";
  }
  if (playable.length === 0 && moss.hand.length > 0) {
    return "Moss is saving energy for a big beast.";
  }
  if (playable.some((c) => c.ability === "guard")) return "Moss may plant a GUARD beast.";
  return "Moss watches the flame, waiting to chain.";
}
