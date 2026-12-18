// Foxfire Fables entry point: input (mouse + keyboard), turn flow with a
// readable rival, animation events turned into floaters/particles/sound,
// and staged screenshot scenes (?shot=title|table|win|loss) that render the
// real game in a real mid-duel state.
import { BY_ID, SUITS } from "./cards.js";
import { newMatch, startTurn, playCard, boardStrikes, checkEnd, drawCard, logLine } from "./state.js";
import { chooseRivalPlay, rivalIntent } from "./ai.js";
import { W, H, LAYOUT, drawMatch, drawTitle, drawEnd, drawHelp, yourHandRects } from "./render.js";
import { ensureAudio, sfx } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
let S = newMatch(20261218);
const timers = [];
const later = (ms, fn) => timers.push(setTimeout(fn, ms));
function clearTimers() { while (timers.length) clearTimeout(timers.pop()); }

const SAMPLE = ["ember-fox", "moss-turtle", "mist-crane", "nova-unicorn"].map((id) => ({ ...BY_ID[id] }));

function floater(text, x, y, color) {
  S.floaters.push({ text, x, y, color, age: 0, born: performance.now() });
}
function burst(x, y, color, n = 16) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 0.6 + Math.random() * 2.2;
    S.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.2,
      r: 2 + Math.random() * 3.5, color, age: 0, life: 550 + Math.random() * 450, born: performance.now(),
    });
  }
}
function slotCenter(who, slot) {
  const spec = who === "you" ? LAYOUT.yourBoard : LAYOUT.rivalBoard;
  return { x: LAYOUT.slotX[slot], y: spec.y + spec.h / 2 };
}

function applyEvents(events) {
  for (const e of events) {
    if (e.type === "play") {
      const c = slotCenter(e.who, e.slot);
      burst(c.x, c.y, SUITS[e.suit].color, e.chain >= 2 ? 30 : 14);
      if (e.chain >= 2) {
        floater("CHAIN x" + e.chain + "!", 120, 250, "#ffd23f");
        S.banner = { text: "FOXFIRE CHAIN x" + e.chain + "!", until: performance.now() + 900 };
        sfx.chain(S.muted, e.chain);
      } else sfx.play(S.muted);
    } else if (e.type === "hit") {
      const c = slotCenter(e.who, e.slot);
      floater("-" + e.amount, c.x, c.y - 40, "#ff8a7a");
      burst(c.x, c.y, "#ffb4a2", 8);
      sfx.hit(S.muted);
    } else if (e.type === "death") {
      const c = slotCenter(e.who, e.slot);
      burst(c.x, c.y, SUITS[e.suit].color, 26);
      floater("POOF!", c.x, c.y - 50, "#fff7ea");
    } else if (e.type === "life") {
      floater("-" + e.amount + " ♥", 1160, e.who === "rival" ? 150 : 536, "#ff6b6b");
      sfx.life(S.muted);
    } else if (e.type === "heal") {
      floater("+" + e.amount + " ♥", 1160, e.who === "you" ? 536 : 150, "#7ee2a0");
      sfx.heal(S.muted);
    } else if (e.type === "chainDraw") {
      sfx.draw(S.muted);
    }
  }
  if (S.mode === "win") sfx.win(S.muted);
  if (S.mode === "loss") sfx.loss(S.muted);
}

function refreshIntent() { S.intent = rivalIntent(S); }

export function startDuel(seed) {
  clearTimers();
  const muted = S.muted;
  S = newMatch(seed);
  S.muted = muted;
  S.mode = "play";
  startTurn(S, "you");
  refreshIntent();
  return S;
}

function tryPlay(handIndex, slot = S.slot) {
  if (S.mode !== "play") return false;
  ensureAudio();
  const result = playCard(S, "you", handIndex, slot);
  if (!result.ok) {
    floater(result.why === "board is full" ? "BOARD FULL!" : "NEED ENERGY!", 640, 540, "#ffb4a2");
    sfx.denied(S.muted);
    return false;
  }
  applyEvents(result.events);
  S.selected = Math.min(S.selected, Math.max(0, S.you.hand.length - 1));
  refreshIntent();
  return true;
}

function rivalTurn() {
  if (S.mode === "win" || S.mode === "loss") return;
  S.mode = "rival";
  startTurn(S, "rival");
  refreshIntent();
  later(650, () => {
    applyEvents(boardStrikes(S, "rival"));
    refreshIntent();
    if (S.mode === "win" || S.mode === "loss") return;
    const step = () => {
      if (S.mode !== "rival") return;
      const choice = chooseRivalPlay(S);
      if (!choice) {
        later(550, () => {
          S.round += 1;
          S.mode = "play";
          startTurn(S, "you");
          applyEvents(boardStrikes(S, "you"));
          refreshIntent();
        });
        return;
      }
      const result = playCard(S, "rival", choice.handIndex, choice.slot);
      if (result.ok) applyEvents(result.events);
      refreshIntent();
      if (S.mode === "win" || S.mode === "loss") return;
      later(820, step);
    };
    later(500, step);
  });
}

function endTurn() {
  if (S.mode !== "play") return;
  ensureAudio();
  logLine(S, "You pass the flame to Moss.");
  rivalTurn();
}

// ---- staged scenes for screenshots: real state, real rendering ----
function stageTable() {
  startDuel(777);
  const put = (who, id, slot, powerBonus = 0, health = null, chain = 0) => {
    const base = BY_ID[id];
    S[who].board[slot] = {
      ...base, uid: 9000 + slot + (who === "you" ? 0 : 50),
      power: base.power + powerBonus, health: health ?? base.health,
      maxHealth: base.health, chain, bornAt: performance.now() - 1000,
    };
  };
  put("rival", "moss-turtle", 0, 0, 4);
  put("rival", "comet-cat", 1, 1, 1, 2);
  put("rival", "mist-crane", 2, 0, 3);
  put("you", "ember-fox", 0, 2, 1, 3);
  put("you", "thorn-deer", 1, 0, 3);
  put("you", "moon-owl", 2, 1, 3, 2);
  S.you.life = 17; S.rival.life = 13;
  S.you.energy = 4; S.you.energyMax = 5;
  S.rival.energy = 2; S.rival.energyMax = 5;
  S.round = 4;
  S.flame = { suit: "flame", chain: 3, owner: "you" };
  S.you.hand = ["cinder-imp", "blaze-hound", "aurora-kirin", "bubble-eel", "sprout-sprite"]
    .map((id, i) => ({ ...BY_ID[id], uid: 9100 + i, bornAt: performance.now() - 1000 }));
  S.rival.hand = ["wildfire-drake", "phoenix-chick", "elder-treant", "tide-serpent"]
    .map((id, i) => ({ ...BY_ID[id], uid: 9200 + i, bornAt: performance.now() - 1000 }));
  S.selected = 1; S.slot = 1;
  S.log = [
    "FOXFIRE CHAIN x3! Ember Fox enters at 4 power.",
    "The chain draws YOU a card.",
    "Comet Cat clashes with Thorn Deer for 4.",
    "Moss is hoarding FLAME — expect a chain.",
  ];
  S.banner = { text: "FOXFIRE CHAIN x3!", until: performance.now() + 60000 };
  refreshIntent();
  S.intent = "Moss is hoarding FLAME — expect a foxfire chain.";
}
function stageEnd(won) {
  stageTable();
  S.banner = null;
  if (won) { S.rival.life = 0; S.you.life = 9; S.mode = "win"; }
  else { S.you.life = 0; S.rival.life = 11; S.mode = "loss"; }
  S.stats = { played: 14, bestChain: 4, damage: 24 };
  S.round = 7;
}

const shot = new URLSearchParams(location.search).get("shot");
if (shot === "table") stageTable();
else if (shot === "win") stageEnd(true);
else if (shot === "loss") stageEnd(false);
else if (shot === "play") startDuel(4242);

// ---- input ----
function toGame(evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((evt.clientX - rect.left) / rect.width) * W,
    y: ((evt.clientY - rect.top) / rect.height) * H,
  };
}
canvas.addEventListener("pointermove", (evt) => {
  const p = toGame(evt);
  S.hover = yourHandRects(S).findIndex((r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y - 18 && p.y <= r.y + r.h);
});
canvas.addEventListener("pointerdown", (evt) => {
  ensureAudio();
  const p = toGame(evt);
  if (S.help) { S.help = false; return; }
  if (S.mode === "title") {
    if (p.x >= 490 && p.x <= 790 && p.y >= 578 && p.y <= 650) startDuel();
    return;
  }
  if (S.mode === "win" || S.mode === "loss") {
    if (p.x >= 490 && p.x <= 790 && p.y >= 478 && p.y <= 550) startDuel();
    return;
  }
  if (S.mode !== "play") return;
  const b = LAYOUT.endTurn;
  if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { endTurn(); return; }
  // click a slot to aim the next card there
  LAYOUT.slotX.forEach((cx, slot) => {
    if (Math.abs(p.x - cx) <= LAYOUT.yourBoard.w / 2 && p.y >= LAYOUT.yourBoard.y && p.y <= LAYOUT.yourBoard.y + LAYOUT.yourBoard.h) {
      S.slot = slot;
      sfx.select(S.muted);
    }
  });
  const idx = yourHandRects(S).findIndex((r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y - 18 && p.y <= r.y + r.h);
  if (idx >= 0) { S.selected = idx; tryPlay(idx, S.slot); }
});
window.addEventListener("keydown", (evt) => {
  const k = evt.key.toLowerCase();
  if (k === "m") { S.muted = !S.muted; return; }
  if (k === "h") { S.help = !S.help; return; }
  if (k === "r") { ensureAudio(); startDuel(); return; }
  if (S.mode === "title" && (k === "enter" || k === " ")) { ensureAudio(); startDuel(); return; }
  if ((S.mode === "win" || S.mode === "loss") && (k === "enter" || k === " ")) { startDuel(); return; }
  if (S.mode !== "play") return;
  if (k === "arrowleft" || k === "a") S.selected = Math.max(0, S.selected - 1);
  else if (k === "arrowright" || k === "d") S.selected = Math.min(S.you.hand.length - 1, S.selected + 1);
  else if (k === "1" || k === "2" || k === "3") S.slot = Number(k) - 1;
  else if (k === "enter" || k === " ") tryPlay(S.selected, S.slot);
  else if (k === "e") endTurn();
  else return;
  evt.preventDefault();
});

// ---- loop ----
let last = performance.now();
function frame(now) {
  const dt = now - last;
  last = now;
  S.shake *= Math.pow(0.0018, dt / 1000);
  if (S.shake < 0.05) S.shake = 0;
  S.floaters = S.floaters.filter((f) => (f.age = now - f.born) < 1150);
  for (const p of S.particles) {
    p.age = now - p.born;
    p.x += p.vx * dt * 0.06;
    p.y += p.vy * dt * 0.06;
    p.vy += dt * 0.0022;
  }
  S.particles = S.particles.filter((p) => p.age < p.life);
  ctx.clearRect(0, 0, W, H);
  if (S.mode === "title") drawTitle(ctx, S, now, SAMPLE);
  else if (S.mode === "win") drawEnd(ctx, S, now, true);
  else if (S.mode === "loss") drawEnd(ctx, S, now, false);
  else drawMatch(ctx, S, now);
  if (S.help) drawHelp(ctx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test / screenshot hooks: the real state and the real actions.
window.__foxfire = {
  get S() { return S; },
  startDuel, tryPlay, endTurn, stageTable, stageEnd,
  forceWin() { S.rival.life = 0; return checkEnd(S); },
  forceLoss() { S.you.life = 0; return checkEnd(S); },
  drawFor(who) { return drawCard(S, who); },
};
