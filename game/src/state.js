// Match state and rules for Foxfire Fables.
//
// The hook: THE FOXFIRE CHAIN. Every beast you play feeds the foxfire flame
// in the middle of the table. Play a suit that matches the flame and the
// chain grows: +1 power per chain link (max +3) and at chain 2+ you draw a
// card. Break the suit and the flame takes the new colour at chain 1. The
// rival's hand is face-up, so you can read their chain before it burns you.
//
// Beasts strike when they enter and again at the start of their owner's
// turn. A strike hits the beast opposite, a GUARD beast if one stands, or
// the rival's life. PIERCE spills excess damage through to the life total.
import { BY_ID, DECK_RECIPE } from "./cards.js";

export const LIFE_START = 24;
export const SLOTS = 3;
export const HAND_MAX = 7;

let uid = 1;
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function shuffledDeck(rng) {
  const deck = DECK_RECIPE.map((id) => ({ ...BY_ID[id], uid: uid++ }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function newSide(name) {
  return {
    name, life: LIFE_START, energy: 0, energyMax: 0,
    hand: [], deck: [], board: [null, null, null], fatigue: 0,
  };
}

export function newMatch(seed = (Math.random() * 1e9) | 0) {
  const rng = makeRng(seed);
  const S = {
    mode: "title", // title | play | rival | win | loss
    round: 1, turn: "you",
    you: newSide("YOU"), rival: newSide("MOSS THE RIVAL"),
    flame: { suit: null, chain: 0, owner: null },
    log: [], floaters: [], particles: [], shake: 0, banner: null,
    selected: 0, slot: 0, hover: -1, muted: false, help: false,
    stats: { played: 0, bestChain: 0, damage: 0 },
    rng, seed, busyUntil: 0, lastPlayedUid: 0, intent: "",
  };
  S.you.deck = shuffledDeck(rng);
  S.rival.deck = shuffledDeck(rng);
  for (let i = 0; i < 4; i++) drawCard(S, "you", true); // +1 at first turn start = 5
  for (let i = 0; i < 5; i++) drawCard(S, "rival", true);
  return S;
}

export function logLine(S, text) {
  S.log.unshift(text);
  if (S.log.length > 4) S.log.pop();
}

export function drawCard(S, who, silent = false) {
  const side = S[who];
  if (side.deck.length === 0) {
    side.fatigue += 1;
    side.life -= side.fatigue;
    if (!silent) logLine(S, `${side.name} is out of stories: fatigue ${side.fatigue}!`);
    return null;
  }
  const card = side.deck.pop();
  if (side.hand.length >= HAND_MAX) {
    if (!silent) logLine(S, `${side.name}'s hand is full: ${card.name} drifts away.`);
    return null;
  }
  card.bornAt = performance.now();
  side.hand.push(card);
  return card;
}

export function startTurn(S, who) {
  const side = S[who];
  side.energyMax = Math.min(6, 2 + S.round);
  side.energy = side.energyMax;
  drawCard(S, who);
  S.turn = who;
  S.flame = { suit: null, chain: 0, owner: who };
  logLine(S, who === "you" ? `Round ${S.round}: your move. Feed the foxfire!` : `Moss takes the table...`);
}

// Where a strike from `slot` lands: opposite beast, else a guard, else life.
export function strikeTarget(S, attackerWho, slot) {
  const foe = attackerWho === "you" ? S.rival : S.you;
  if (foe.board[slot]) return { kind: "beast", slot };
  const guard = foe.board.findIndex((b) => b && b.ability === "guard");
  if (guard >= 0) return { kind: "beast", slot: guard, guarded: true };
  return { kind: "life" };
}

function hurtBeast(S, who, slot, amount, events) {
  const beast = S[who].board[slot];
  if (!beast || amount <= 0) return 0;
  beast.health -= amount;
  events.push({ type: "hit", who, slot, amount, uid: beast.uid });
  if (beast.health <= 0) {
    S[who].board[slot] = null;
    events.push({ type: "death", who, slot, name: beast.name, suit: beast.suit });
    logLine(S, `${beast.name} returns to the storybook.`);
  }
  return amount;
}

function hurtLife(S, who, amount, events) {
  if (amount <= 0) return;
  S[who].life -= amount;
  S.shake = Math.max(S.shake, who === "you" ? 7 : 5);
  events.push({ type: "life", who, amount });
  if (who === "rival") S.stats.damage += amount;
}

// One beast strikes. Returns animation events for the renderer to celebrate.
export function strike(S, who, slot, events = []) {
  const beast = S[who].board[slot];
  if (!beast) return events;
  const foeWho = who === "you" ? "rival" : "you";
  const target = strikeTarget(S, who, slot);
  events.push({ type: "lunge", who, slot, uid: beast.uid });
  if (target.kind === "life") {
    hurtLife(S, foeWho, beast.power, events);
    logLine(S, `${beast.name} strikes ${S[foeWho].name} for ${beast.power}!`);
  } else {
    const defender = S[foeWho].board[target.slot];
    const excess = beast.power - Math.max(0, defender.health);
    hurtBeast(S, foeWho, target.slot, beast.power, events);
    logLine(S, `${beast.name} clashes with ${defender.name} for ${beast.power}.`);
    if (beast.ability === "pierce" && excess > 0 && !S[foeWho].board[target.slot]) {
      hurtLife(S, foeWho, excess, events);
      logLine(S, `Pierce! ${excess} spills through to ${S[foeWho].name}.`);
    }
  }
  checkEnd(S);
  return events;
}

export function canPlay(S, who, handIndex) {
  const side = S[who];
  const card = side.hand[handIndex];
  if (!card) return { ok: false, why: "no card" };
  if (card.cost > side.energy) return { ok: false, why: "not enough energy" };
  if (!side.board.some((b) => !b)) return { ok: false, why: "board is full" };
  return { ok: true };
}

// Play a card into a slot (first free slot when slot is taken). Applies the
// foxfire chain, entry ability, then the entry strike. Returns events.
export function playCard(S, who, handIndex, slotWanted = 0) {
  const side = S[who];
  const foeWho = who === "you" ? "rival" : "you";
  const check = canPlay(S, who, handIndex);
  if (!check.ok) return { ok: false, why: check.why, events: [] };
  let slot = slotWanted;
  if (side.board[slot]) slot = side.board.findIndex((b) => !b);
  const [card] = side.hand.splice(handIndex, 1);
  side.energy -= card.cost;

  // The foxfire chain: match the flame's suit to grow it.
  const matched = S.flame.suit === card.suit && S.flame.owner === who;
  S.flame = { suit: card.suit, chain: matched ? S.flame.chain + 1 : 1, owner: who };
  const chainBonus = Math.min(3, S.flame.chain - 1);
  const beast = {
    ...card, power: card.power + chainBonus, maxHealth: card.health,
    chain: S.flame.chain, bornAt: performance.now(),
  };
  side.board[slot] = beast;
  S.lastPlayedUid = beast.uid;
  if (who === "you") {
    S.stats.played += 1;
    S.stats.bestChain = Math.max(S.stats.bestChain, S.flame.chain);
  }
  const events = [{ type: "play", who, slot, uid: beast.uid, suit: card.suit, chain: S.flame.chain }];
  logLine(S, matched
    ? `FOXFIRE CHAIN x${S.flame.chain}! ${card.name} enters at ${beast.power} power.`
    : `${side.name} plays ${card.name} (${card.suit}). The flame turns ${card.suit}.`);
  if (matched && S.flame.chain >= 2) {
    drawCard(S, who);
    events.push({ type: "chainDraw", who });
    logLine(S, `The chain draws ${side.name} a card.`);
  }

  const ab = card.ability || "";
  if (ab.startsWith("splash")) {
    const n = Number(ab.slice(6));
    for (let i = 0; i < SLOTS; i++) if (S[foeWho].board[i]) hurtBeast(S, foeWho, i, n, events);
  } else if (ab.startsWith("heal")) {
    const n = Number(ab.slice(4));
    side.life = Math.min(LIFE_START + 6, side.life + n);
    events.push({ type: "heal", who, amount: n });
    logLine(S, `${card.name} mends ${side.name} for ${n}.`);
  } else if (ab.startsWith("draw")) {
    for (let i = 0; i < Number(ab.slice(4)); i++) drawCard(S, who);
  }
  strike(S, who, slot, events);
  checkEnd(S);
  return { ok: true, events, slot, chain: S.flame.chain };
}

// At the start of a side's turn its standing beasts strike again, left to right.
export function boardStrikes(S, who) {
  const events = [];
  for (let slot = 0; slot < SLOTS; slot++) {
    if (S.mode === "win" || S.mode === "loss") break;
    if (S[who].board[slot]) strike(S, who, slot, events);
  }
  return events;
}

export function checkEnd(S) {
  if (S.mode === "win" || S.mode === "loss") return S.mode;
  if (S.rival.life <= 0 && S.you.life > 0) { S.mode = "win"; logLine(S, "Moss bows. The last light is yours!"); }
  else if (S.you.life <= 0) { S.mode = "loss"; logLine(S, "The foxfire gutters out... this time."); }
  return S.mode;
}
