// Canvas rendering for Foxfire Fables: a storybook night table, huge card
// faces (cost, power and health as big numerals), suit shapes in colour,
// both hands face-up, both life totals always on screen, and the foxfire
// flame with its chain count burning in the left rail.
import { SUITS, abilityLabel } from "./cards.js";

export const W = 1280, H = 720;
export const LAYOUT = {
  rivalHand: { y: 54, w: 102, h: 132, gap: 10 },
  rivalBoard: { y: 206, w: 142, h: 150 },
  yourBoard: { y: 376, w: 142, h: 150 },
  yourHand: { y: 528, w: 138, h: 186, gap: 8 },
  slotX: [452, 640, 828],
  endTurn: { x: 1072, y: 356, w: 184, h: 60 },
};

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function suitShape(ctx, shape, cx, cy, s, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  if (shape === "flame") {
    ctx.moveTo(cx, cy - s);
    ctx.bezierCurveTo(cx + s * 0.9, cy - s * 0.1, cx + s * 0.55, cy + s * 0.75, cx, cy + s * 0.85);
    ctx.bezierCurveTo(cx - s * 0.55, cy + s * 0.75, cx - s * 0.9, cy - s * 0.1, cx, cy - s);
  } else if (shape === "leaf") {
    ctx.moveTo(cx - s * 0.8, cy + s * 0.8);
    ctx.bezierCurveTo(cx - s * 0.7, cy - s * 0.6, cx + s * 0.3, cy - s, cx + s * 0.85, cy - s * 0.85);
    ctx.bezierCurveTo(cx + s * 0.7, cy + s * 0.5, cx - s * 0.1, cy + s * 0.85, cx - s * 0.8, cy + s * 0.8);
  } else if (shape === "wave") {
    ctx.moveTo(cx - s, cy + s * 0.3);
    ctx.bezierCurveTo(cx - s * 0.4, cy - s * 0.9, cx + s * 0.1, cy - s * 0.9, cx + s * 0.45, cy - s * 0.25);
    ctx.bezierCurveTo(cx + s * 0.75, cy + s * 0.3, cx + s * 0.6, cy + s * 0.85, cx, cy + s * 0.85);
    ctx.bezierCurveTo(cx - s * 0.6, cy + s * 0.85, cx - s, cy + s * 0.7, cx - s, cy + s * 0.3);
  } else {
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? s : s * 0.45;
      const px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// A cute geometric beast face per suit: fox ears, leaf sprout, wave fins, star horn.
function beastFace(ctx, card, cx, cy, s) {
  const suit = SUITS[card.suit];
  ctx.save();
  ctx.fillStyle = suit.color;
  if (card.suit === "flame") {
    for (const d of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + d * s * 0.75, cy - s * 0.25);
      ctx.lineTo(cx + d * s * 0.95, cy - s * 1.05);
      ctx.lineTo(cx + d * s * 0.15, cy - s * 0.7);
      ctx.closePath(); ctx.fill();
    }
  } else if (card.suit === "wave") {
    for (const d of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + d * s * 0.95, cy, s * 0.42, s * 0.2, d * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (card.suit === "star") {
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.16, cy - s * 0.62);
    ctx.lineTo(cx, cy - s * 1.25);
    ctx.lineTo(cx + s * 0.16, cy - s * 0.62);
    ctx.closePath(); ctx.fill();
  }
  ctx.beginPath();
  ctx.ellipse(cx, cy, s * 0.82, s * 0.72, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#fff7ea";
  ctx.fill();
  ctx.lineWidth = Math.max(2, s * 0.09);
  ctx.strokeStyle = suit.deep;
  ctx.stroke();
  if (card.suit === "leaf") suitShape(ctx, "leaf", cx, cy - s * 0.95, s * 0.42, suit.color);
  ctx.fillStyle = "#26303b";
  for (const d of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(cx + d * s * 0.34, cy - s * 0.08, s * 0.11, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "#26303b";
  ctx.lineWidth = Math.max(2, s * 0.08);
  ctx.beginPath();
  ctx.arc(cx, cy + s * 0.18, s * 0.3, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = "rgba(255,120,120,.55)";
  for (const d of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(cx + d * s * 0.58, cy + s * 0.22, s * 0.16, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function badge(ctx, x, y, r, fill, text, textColor = "#fff") {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#fff7ea";
  ctx.stroke();
  ctx.fillStyle = textColor;
  ctx.font = `900 ${r * 1.25}px system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y + 1);
  ctx.restore();
}

// One card face. opts: dim (unaffordable), glow (chain match), hurt flash.
export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const suit = SUITS[card.suit];
  ctx.save();
  if (opts.lift) y -= opts.lift;
  ctx.shadowColor = "rgba(0,0,0,.45)";
  ctx.shadowBlur = opts.glow ? 26 : 12;
  ctx.shadowOffsetY = 5;
  rr(ctx, x, y, w, h, 14);
  ctx.fillStyle = opts.glow ? "#fff3cf" : "#fffaf0";
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.shadowColor = "transparent";
  ctx.lineWidth = opts.selected ? 6 : 3.5;
  ctx.strokeStyle = opts.selected ? "#ffd23f" : suit.deep;
  ctx.stroke();
  // suit band
  rr(ctx, x + 5, y + 5, w - 10, h * 0.34, 10);
  ctx.fillStyle = suit.pale;
  ctx.fill();
  beastFace(ctx, card, x + w / 2, y + h * 0.21, Math.min(w, h) * 0.2);
  suitShape(ctx, suit.shape, x + w - 17, y + 19, 11, suit.color);
  // name
  ctx.fillStyle = "#26303b";
  ctx.textAlign = "center";
  ctx.font = `900 ${Math.max(12, w * 0.102)}px system-ui, sans-serif`;
  ctx.fillText(card.name, x + w / 2, y + h * 0.49);
  ctx.font = `800 ${Math.max(10, w * 0.082)}px system-ui, sans-serif`;
  ctx.fillStyle = suit.deep;
  ctx.fillText(suit.name + (abilityLabel(card) ? " · " + abilityLabel(card) : ""), x + w / 2, y + h * 0.49 + Math.max(16, w * 0.135));
  if (h >= 180) {
    ctx.font = `600 ${Math.max(10, w * 0.078)}px system-ui, sans-serif`;
    ctx.fillStyle = "#5a6672";
    const words = card.text.split(" ");
    let line = "", ly = y + h * 0.675;
    for (const word of words) {
      if ((line + " " + word).trim().length > 22) { ctx.fillText(line.trim(), x + w / 2, ly); ly += 15; line = ""; }
      line += " " + word;
    }
    if (line.trim()) ctx.fillText(line.trim(), x + w / 2, ly);
  }
  // big numerals: cost top-left, power bottom-left, health bottom-right
  badge(ctx, x + 19, y + 19, Math.max(15, w * 0.135), "#f59e0b", String(card.cost));
  badge(ctx, x + 21, y + h - 21, Math.max(16, w * 0.145), "#dc2626", String(card.power));
  const hurt = card.maxHealth !== undefined && card.health < card.maxHealth;
  badge(ctx, x + w - 21, y + h - 21, Math.max(16, w * 0.145), hurt ? "#b91c1c" : "#16a34a", String(card.health));
  if (opts.dim) {
    rr(ctx, x, y, w, h, 14);
    ctx.fillStyle = "rgba(30,35,60,.48)";
    ctx.fill();
  }
  ctx.restore();
}

function drawTable(ctx, t, felt = true) {
  const g = ctx.createRadialGradient(640, 360, 120, 640, 360, 780);
  g.addColorStop(0, "#2c4a3e");
  g.addColorStop(0.55, "#1d3a34");
  g.addColorStop(1, "#12251f");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // fireflies / stars
  for (let i = 0; i < 70; i++) {
    const x = ((i * 173) % 1280) + Math.sin(t / 900 + i) * 6;
    const y = ((i * 97) % 720) + Math.cos(t / 1100 + i * 2) * 5;
    ctx.fillStyle = `rgba(255,230,160,${0.25 + 0.35 * Math.abs(Math.sin(t / 700 + i))})`;
    ctx.beginPath();
    ctx.arc(x, y, i % 5 === 0 ? 2.4 : 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // table felt
  if (!felt) return;
  rr(ctx, 238, 44, 804, 632, 28);
  ctx.fillStyle = "rgba(255,250,235,.06)";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "rgba(255,230,170,.35)";
  ctx.stroke();
}

function energyOrbs(ctx, side, x, y) {
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(x + i * 24, y, 9.5, 0, Math.PI * 2);
    ctx.fillStyle = i < side.energy ? "#fbbf24" : "rgba(255,255,255,.16)";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(255,247,234,.7)";
    ctx.stroke();
  }
  ctx.fillStyle = "#ffe9b8";
  ctx.font = "900 19px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(`${side.energy}/${side.energyMax}`, x + 148, y + 7);
}

function lifePlate(ctx, label, life, x, y, align = "left") {
  ctx.save();
  ctx.textAlign = align;
  ctx.fillStyle = "#ffe9b8";
  ctx.font = "900 19px system-ui, sans-serif";
  ctx.fillText(label, x, y);
  ctx.font = "900 58px system-ui, sans-serif";
  ctx.fillStyle = life <= 6 ? "#ff6b6b" : "#fff7ea";
  ctx.fillText("♥ " + life, x, y + 56);
  ctx.restore();
}

function drawFlameRail(ctx, S, t) {
  rr(ctx, 18, 44, 204, 632, 22);
  ctx.fillStyle = "rgba(10,22,18,.72)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,230,170,.4)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffe9b8";
  ctx.font = "900 21px system-ui, sans-serif";
  ctx.fillText("THE FOXFIRE", 120, 82);
  const flame = S.flame;
  const suit = flame.suit ? SUITS[flame.suit] : null;
  const pulse = 1 + Math.sin(t / 240) * 0.06 + Math.min(0.35, flame.chain * 0.07);
  ctx.save();
  ctx.translate(120, 168);
  ctx.scale(pulse, pulse);
  suitShape(ctx, "flame", 0, 0, 62, suit ? suit.color : "#5b6b62");
  suitShape(ctx, "flame", 0, 14, 34, suit ? "#fff3cf" : "#8fa398");
  ctx.restore();
  if (suit) suitShape(ctx, suit.shape, 120, 168, 20, suit.deep);
  ctx.fillStyle = "#fff7ea";
  ctx.font = "900 34px system-ui, sans-serif";
  ctx.fillText(flame.chain > 0 ? "CHAIN x" + flame.chain : "NO CHAIN", 120, 272);
  ctx.font = "700 16px system-ui, sans-serif";
  ctx.fillStyle = "#cfe3d4";
  const lines = flame.suit
    ? [`Flame burns ${SUITS[flame.suit].name}.`, "Match its suit:", "+power & draw a card!"]
    : ["Play a beast to light it.", "Match its suit next:", "+power & draw a card!"];
  lines.forEach((l, i) => ctx.fillText(l, 120, 300 + i * 22));
  ctx.fillStyle = "#ffe9b8";
  ctx.font = "900 17px system-ui, sans-serif";
  ctx.fillText("STORY LOG", 120, 404);
  ctx.textAlign = "left";
  ctx.font = "600 14.5px system-ui, sans-serif";
  ctx.fillStyle = "#e7f0e4";
  S.log.forEach((l, i) => {
    const words = l.split(" ");
    let line = "", ly = 430 + i * 56;
    for (const word of words) {
      if ((line + " " + word).length > 23) { ctx.fillText(line, 34, ly); ly += 18; line = ""; }
      line += (line ? " " : "") + word;
    }
    if (line) ctx.fillText(line, 34, ly);
  });
}

function drawRightRail(ctx, S) {
  rr(ctx, 1058, 44, 204, 632, 22);
  ctx.fillStyle = "rgba(10,22,18,.72)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255,230,170,.4)";
  ctx.lineWidth = 2;
  ctx.stroke();
  lifePlate(ctx, "MOSS · RIVAL", S.rival.life, 1160, 84, "center");
  ctx.textAlign = "center";
  ctx.fillStyle = "#cfe3d4";
  ctx.font = "700 15px system-ui, sans-serif";
  ctx.fillText(`deck ${S.rival.deck.length} · hand ${S.rival.hand.length}`, 1160, 168);
  energyOrbs(ctx, S.rival, 1078, 196);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffe9b8";
  ctx.font = "900 24px system-ui, sans-serif";
  ctx.fillText("ROUND " + S.round, 1160, 262);
  ctx.font = "800 17px system-ui, sans-serif";
  ctx.fillStyle = S.turn === "you" && S.mode === "play" ? "#7ee2a0" : "#ffb4a2";
  ctx.fillText(S.mode === "play" ? "YOUR TURN" : S.mode === "rival" ? "MOSS MOVES…" : "", 1160, 288);
  if (S.intent) {
    ctx.font = "700 14px system-ui, sans-serif";
    ctx.fillStyle = "#ffd9a0";
    const words = S.intent.split(" ");
    let line = "", ly = 312;
    for (const word of words) {
      if ((line + " " + word).length > 26) { ctx.fillText(line, 1160, ly); ly += 17; line = ""; }
      line += (line ? " " : "") + word;
    }
    if (line) ctx.fillText(line, 1160, ly);
  }
  // end turn button
  const b = LAYOUT.endTurn;
  const active = S.mode === "play";
  rr(ctx, b.x, b.y, b.w, b.h, 16);
  ctx.fillStyle = active ? "#f59e0b" : "rgba(255,255,255,.14)";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = active ? "#fff3cf" : "rgba(255,255,255,.3)";
  ctx.stroke();
  ctx.fillStyle = active ? "#3a2403" : "#9fb3a8";
  ctx.font = "900 27px system-ui, sans-serif";
  ctx.fillText("END TURN ▸", b.x + b.w / 2, b.y + 40);
  lifePlate(ctx, "YOU", S.you.life, 1160, 470, "center");
  ctx.fillStyle = "#cfe3d4";
  ctx.font = "700 15px system-ui, sans-serif";
  ctx.fillText(`deck ${S.you.deck.length} · hand ${S.you.hand.length}`, 1160, 554);
  energyOrbs(ctx, S.you, 1078, 584);
  ctx.textAlign = "center";
  ctx.font = "600 13.5px system-ui, sans-serif";
  ctx.fillStyle = "#9fb3a8";
  ctx.fillText("click card = play · 1-3 slot", 1160, 632);
  ctx.fillText("←→ select · Enter play · E end", 1160, 652);
}

function handPositions(count, spec) {
  const total = count * spec.w + (count - 1) * spec.gap;
  const startX = 640 - total / 2;
  return Array.from({ length: count }, (_, i) => startX + i * (spec.w + spec.gap));
}

export function yourHandRects(S) {
  const spec = LAYOUT.yourHand;
  return handPositions(S.you.hand.length, spec).map((x) => ({ x, y: spec.y, w: spec.w, h: spec.h }));
}

function drawBoardRow(ctx, S, who, spec, t) {
  LAYOUT.slotX.forEach((cx, slot) => {
    const x = cx - spec.w / 2, y = spec.y;
    rr(ctx, x, y, spec.w, spec.h, 16);
    ctx.fillStyle = "rgba(0,0,0,.22)";
    ctx.fill();
    ctx.setLineDash([7, 6]);
    ctx.lineWidth = who === "you" && S.slot === slot && S.mode === "play" ? 4 : 2;
    ctx.strokeStyle = who === "you" && S.slot === slot && S.mode === "play" ? "#ffd23f" : "rgba(255,240,200,.4)";
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "rgba(255,240,200,.55)";
    ctx.font = "900 17px system-ui, sans-serif";
    ctx.textAlign = "center";
    if (!S[who].board[slot]) ctx.fillText(who === "you" ? "SLOT " + (slot + 1) : "·", cx, y + spec.h / 2 + 6);
    const beast = S[who].board[slot];
    if (beast) {
      const age = Math.min(1, (t - (beast.bornAt || 0)) / 320);
      const pop = 1 + Math.sin(age * Math.PI) * 0.05;
      ctx.save();
      ctx.translate(cx, y + spec.h / 2);
      ctx.scale(pop, pop);
      ctx.translate(-cx, -(y + spec.h / 2));
      drawCard(ctx, beast, x, y, spec.w, spec.h, {});
      ctx.restore();
      if (beast.chain >= 2) {
        ctx.font = "900 15px system-ui, sans-serif";
        ctx.textAlign = "center";
        const label = "CHAIN x" + beast.chain;
        const tw = ctx.measureText(label).width + 18;
        rr(ctx, cx - tw / 2, y + spec.h - 11, tw, 22, 11);
        ctx.fillStyle = "#ea580c";
        ctx.fill();
        ctx.fillStyle = "#fff7ea";
        ctx.fillText(label, cx, y + spec.h + 5);
      }
    }
  });
}

export function drawMatch(ctx, S, t) {
  ctx.save();
  if (S.shake > 0.2) ctx.translate((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake);
  drawTable(ctx, t);
  drawFlameRail(ctx, S, t);
  drawRightRail(ctx, S);
  // rival intent banner
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffe9b8";
  ctx.font = "900 19px system-ui, sans-serif";
  ctx.fillText("MOSS THE RIVAL — hand face-up, read the chain!", 640, 34);

  // rival hand (face-up, readable values)
  const rh = LAYOUT.rivalHand;
  handPositions(S.rival.hand.length, rh).forEach((x, i) => {
    drawCard(ctx, S.rival.hand[i], x, rh.y, rh.w, rh.h, { dim: S.rival.hand[i].cost > S.rival.energy && S.mode === "rival" });
  });
  drawBoardRow(ctx, S, "rival", LAYOUT.rivalBoard, t);
  // versus divider
  if (!S.banner || t >= S.banner.until) {
    const rule = "beasts strike the lane opposite · GUARD first · PIERCE spills through";
    ctx.font = "800 16px system-ui, sans-serif";
    const tw = ctx.measureText(rule).width + 36;
    rr(ctx, 640 - tw / 2, 356, tw, 30, 15);
    ctx.fillStyle = "rgba(10,22,18,.85)";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(255,210,63,.65)";
    ctx.stroke();
    ctx.fillStyle = "#ffd9a0";
    ctx.fillText(rule, 640, 377);
  }
  drawBoardRow(ctx, S, "you", LAYOUT.yourBoard, t);
  // your hand
  const rects = yourHandRects(S);
  rects.forEach((r, i) => {
    const card = S.you.hand[i];
    const chainMatch = S.flame.owner === "you" && S.flame.suit === card.suit;
    drawCard(ctx, card, r.x, r.y, r.w, r.h, {
      dim: card.cost > S.you.energy || S.mode !== "play",
      selected: S.selected === i && S.mode === "play",
      glow: chainMatch && S.mode === "play",
      lift: S.hover === i || S.selected === i ? 16 : 0,
    });
    if (chainMatch && S.mode === "play") {
      ctx.fillStyle = "#ffd23f";
      ctx.font = "900 17px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("CHAIN!", r.x + r.w / 2, r.y - 24);
    }
  });
  // floaters
  for (const f of S.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.age / 1100);
    ctx.font = "900 34px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(20,20,20,.7)";
    ctx.strokeText(f.text, f.x, f.y - f.age * 0.045);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y - f.age * 0.045);
    ctx.globalAlpha = 1;
  }
  for (const p of S.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (S.banner && t < S.banner.until) {
    ctx.font = "900 42px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 8;
    ctx.strokeStyle = "rgba(30,18,4,.8)";
    ctx.strokeText(S.banner.text, 640, 374);
    ctx.fillStyle = "#ffd23f";
    ctx.fillText(S.banner.text, 640, 374);
  }
  ctx.restore();
}

export function drawTitle(ctx, S, t, sampleCards) {
  drawTable(ctx, t, false);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffe9b8";
  ctx.font = "900 92px Georgia, serif";
  ctx.fillText("FOXFIRE FABLES", 640, 138);
  ctx.font = "700 27px Georgia, serif";
  ctx.fillStyle = "#fff7ea";
  ctx.fillText("Match the flame's suit to ignite the chain — +power, draw, burn Moss down!", 640, 190);
  sampleCards.forEach((card, i) => {
    const x = 640 + (i - 1.5) * 196 - 82;
    const bob = Math.sin(t / 480 + i * 1.4) * 8;
    drawCard(ctx, card, x, 232 + bob, 164, 222, { glow: i === 1 });
  });
  ctx.font = "800 23px system-ui, sans-serif";
  ctx.fillStyle = "#cfe3d4";
  ctx.fillText("Both hands face-up · 24 life each · GUARD blocks · PIERCE spills through", 640, 512);
  ctx.fillText("Click a card to play it · 1–3 choose slot · E ends your turn", 640, 546);
  rr(ctx, 490, 578, 300, 72, 18);
  ctx.fillStyle = "#f59e0b";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#fff3cf";
  ctx.stroke();
  ctx.fillStyle = "#3a2403";
  ctx.font = "900 34px system-ui, sans-serif";
  ctx.fillText("▶  START DUEL", 640, 626);
}

export function drawEnd(ctx, S, t, won) {
  drawMatch(ctx, S, t);
  ctx.fillStyle = "rgba(8,16,12,.68)";
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.font = "900 96px Georgia, serif";
  ctx.fillStyle = won ? "#ffd23f" : "#ff8a7a";
  ctx.fillText(won ? "YOU WIN!" : "MOSS WINS", 640, 252);
  ctx.font = "700 30px Georgia, serif";
  ctx.fillStyle = "#fff7ea";
  ctx.fillText(won
    ? "The last foxfire bows to you. Moss applauds with both paws."
    : "The foxfire gutters out — shuffle the storybook and try again.", 640, 308);
  ctx.font = "900 30px system-ui, sans-serif";
  ctx.fillStyle = "#ffe9b8";
  ctx.fillText(`♥ YOU ${Math.max(0, S.you.life)}   ·   MOSS ${Math.max(0, S.rival.life)} ♥`, 640, 376);
  ctx.font = "800 24px system-ui, sans-serif";
  ctx.fillStyle = "#cfe3d4";
  ctx.fillText(`Rounds ${S.round} · Cards played ${S.stats.played} · Best chain x${Math.max(1, S.stats.bestChain)} · Damage dealt ${S.stats.damage}`, 640, 424);
  rr(ctx, 490, 478, 300, 72, 18);
  ctx.fillStyle = "#f59e0b";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#fff3cf";
  ctx.stroke();
  ctx.fillStyle = "#3a2403";
  ctx.font = "900 32px system-ui, sans-serif";
  ctx.fillText("↻  PLAY AGAIN", 640, 526);
  ctx.font = "700 18px system-ui, sans-serif";
  ctx.fillStyle = "#9fb3a8";
  ctx.fillText("or press R", 640, 584);
}

export function drawHelp(ctx) {
  ctx.fillStyle = "rgba(8,16,12,.82)";
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffe9b8";
  ctx.font = "900 44px Georgia, serif";
  ctx.fillText("How to play Foxfire Fables", 300, 130);
  ctx.font = "600 24px system-ui, sans-serif";
  ctx.fillStyle = "#fff7ea";
  const lines = [
    "• Reduce Moss from 24 life to 0 before Moss does the same to you.",
    "• Energy grows each round (3 → 6). Click a card to play it into a slot.",
    "• THE FOXFIRE: the flame takes the suit you just played. Match it with",
    "   your next card to grow the CHAIN: +1 power per link and draw a card.",
    "• Beasts strike on entry and at the start of their owner's turn: the",
    "   lane opposite first, a GUARD beast before life, PIERCE spills excess.",
    "• Moss's hand is face-up and its intent is announced — counter it!",
    "• Keys: ←→ select, 1–3 slot, Enter play, E end turn, M mute, R restart.",
  ];
  lines.forEach((l, i) => ctx.fillText(l, 300, 196 + i * 42));
  ctx.font = "800 22px system-ui, sans-serif";
  ctx.fillStyle = "#ffd23f";
  ctx.fillText("Press H or click to close", 300, 596);
}
