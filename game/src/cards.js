// Foxfire Fables card pool: four suits told apart by colour AND shape, so a
// hand reads at thumbnail size. Every beast is an original little fable animal.
export const SUITS = {
  flame: { name: "FLAME", color: "#ff7a2f", deep: "#c2410c", pale: "#ffe3cf", shape: "flame" },
  leaf:  { name: "LEAF",  color: "#3fae5a", deep: "#166534", pale: "#d9f2df", shape: "leaf" },
  wave:  { name: "WAVE",  color: "#2f8fe0", deep: "#075985", pale: "#d6ecfd", shape: "wave" },
  star:  { name: "STAR",  color: "#8b5cf6", deep: "#5b21b6", pale: "#e9e2fd", shape: "star" },
};

// ability: guard = face strikes must hit it first; pierce = excess damage
// spills to the rival; splash n = n damage to every enemy beast on entry;
// heal n / draw n resolve on entry. text is the one line printed on the card.
export const POOL = [
  { id: "ember-fox",      name: "Ember Fox",      suit: "flame", cost: 1, power: 2, health: 1, ability: null,        text: "Quick paws, warm heart." },
  { id: "cinder-imp",     name: "Cinder Imp",     suit: "flame", cost: 2, power: 3, health: 2, ability: "pierce",    text: "PIERCE: excess hits rival." },
  { id: "blaze-hound",    name: "Blaze Hound",    suit: "flame", cost: 3, power: 4, health: 3, ability: null,        text: "It fetches thunder." },
  { id: "phoenix-chick",  name: "Phoenix Chick",  suit: "flame", cost: 4, power: 5, health: 4, ability: "splash1",   text: "ENTRY: 1 dmg to all foes." },
  { id: "wildfire-drake", name: "Wildfire Drake", suit: "flame", cost: 6, power: 8, health: 6, ability: "splash2",   text: "ENTRY: 2 dmg to all foes." },
  { id: "sprout-sprite",  name: "Sprout Sprite",  suit: "leaf",  cost: 1, power: 1, health: 3, ability: "guard",     text: "GUARD: strikes hit me first." },
  { id: "moss-turtle",    name: "Moss Turtle",    suit: "leaf",  cost: 2, power: 1, health: 6, ability: "guard",     text: "GUARD: strikes hit me first." },
  { id: "thorn-deer",     name: "Thorn Deer",     suit: "leaf",  cost: 3, power: 3, health: 4, ability: "heal2",     text: "ENTRY: heal your life 2." },
  { id: "elder-treant",   name: "Elder Treant",   suit: "leaf",  cost: 5, power: 4, health: 8, ability: "guard",     text: "GUARD: strikes hit me first." },
  { id: "bubble-eel",     name: "Bubble Eel",     suit: "wave",  cost: 1, power: 2, health: 2, ability: null,        text: "Slippery as a rumour." },
  { id: "mist-crane",     name: "Mist Crane",     suit: "wave",  cost: 2, power: 2, health: 3, ability: "draw1",     text: "ENTRY: draw a card." },
  { id: "tide-serpent",   name: "Tide Serpent",   suit: "wave",  cost: 4, power: 5, health: 5, ability: null,        text: "The river, remembering." },
  { id: "maelstrom-whale",name: "Maelstrom Whale",suit: "wave",  cost: 6, power: 7, health: 7, ability: "splash1",   text: "ENTRY: 1 dmg to all foes." },
  { id: "comet-cat",      name: "Comet Cat",      suit: "star",  cost: 2, power: 3, health: 1, ability: "pierce",    text: "PIERCE: excess hits rival." },
  { id: "moon-owl",       name: "Moon Owl",       suit: "star",  cost: 3, power: 3, health: 3, ability: "draw1",     text: "ENTRY: draw a card." },
  { id: "aurora-kirin",   name: "Aurora Kirin",   suit: "star",  cost: 4, power: 4, health: 5, ability: "heal3",     text: "ENTRY: heal your life 3." },
  { id: "nova-unicorn",   name: "Nova Unicorn",   suit: "star",  cost: 5, power: 6, health: 4, ability: "pierce",    text: "PIERCE: excess hits rival." },
];

export const BY_ID = Object.fromEntries(POOL.map((c) => [c.id, c]));

// A 24-card storybook deck: cheap beasts to start chains, two finishers.
export const DECK_RECIPE = [
  "ember-fox", "ember-fox", "sprout-sprite", "sprout-sprite", "bubble-eel", "bubble-eel",
  "cinder-imp", "moss-turtle", "mist-crane", "comet-cat", "comet-cat",
  "blaze-hound", "thorn-deer", "moon-owl", "moon-owl",
  "phoenix-chick", "tide-serpent", "aurora-kirin",
  "elder-treant", "nova-unicorn", "wildfire-drake", "maelstrom-whale",
  "blaze-hound", "mist-crane",
];

export function abilityLabel(card) {
  if (!card.ability) return "";
  if (card.ability === "guard") return "GUARD";
  if (card.ability === "pierce") return "PIERCE";
  if (card.ability.startsWith("splash")) return "SPLASH " + card.ability.slice(6);
  if (card.ability.startsWith("heal")) return "HEAL " + card.ability.slice(4);
  if (card.ability.startsWith("draw")) return "DRAW " + card.ability.slice(4);
  return "";
}
