"use strict";
const assert = require("node:assert/strict"),
  B = require("./battle");
require("./data/cards.js");
const C = PTCGP_DATA.cards,
  card = (n) => {
    let c = C.find((c) => c.id === n || c.name === n);
    assert.ok(c, n);
    return c;
  };
function deck(...names) {
  assert.equal(names.length, 10);
  return { name: names[0], cards: names.flatMap((n) => [card(n), card(n)]) };
}
const base = [
  "Professor's Research",
  "Poké Ball",
  "Sabrina",
  "Giant Cape",
  "Leaf",
];
const pika = deck(
  "A1-096",
  "A1-104",
  "Voltorb",
  "Electrode",
  "Potion",
  ...base,
);
const psy = deck(
  "Mewtwo ex",
  "Ralts",
  "Kirlia",
  "A1-132",
  "Rare Candy",
  ...base,
);
const fire = deck(
  "A1-047",
  "Charmander",
  "Charmeleon",
  "A1-036",
  "Rare Candy",
  ...base,
);
const dark = deck(
  "Darkrai ex",
  "Koffing",
  "Weezing",
  "Potion",
  "Rocky Helmet",
  ...base,
);
const legal = (s, type) => B.getLegalActions(s).filter((r) => r.type === type);
function act(s, type, args = {}) {
  let r = legal(s, type).find((r) =>
    Object.keys(args).every((k) => args[k] === r[k]),
  );
  assert.ok(r, JSON.stringify([type, args, B.getLegalActions(s)]));
  assert.ok(B.applyAction(s, r));
}
function fixture(left = ["Mewtwo ex"], right = ["Mewtwo ex"]) {
  let s = B.createGame(pika, psy, { seed: 1, humanPlayers: [0, 1] });
  for (let i = 0; i < 2; i++) {
    let p = s.players[i];
    p.hand = (i ? right : left).map((n) =>
      typeof n === "string" ? card(n) : n,
    );
    while (p.hand.length) assert.ok(B.setupPlace(s, i, 0));
    B.finishSetup(s, i);
  }
  s.turn = 3;
  for (let p of s.players) p.hand = [];
  return [s, ...s.players];
}
function train(s, n, fields = {}) {
  let p = s.players[s.current];
  p.hand.unshift(card(n));
  act(s, "playTrainer", { handIndex: 0, ...fields });
}
const hit = {
  ...card("Mewtwo ex"),
  type: "Fire",
  attacks: [{ name: "Test", cost: [], damage: 30 }],
};
let passed = 0;
function test(name, f) {
  f();
  passed++;
  console.log("ok", name);
}
test("setup, energy, evolution timing and payment", () => {
  let d = { cards: [card("Charmander"), ...Array(19).fill(card("Old Amber"))] };
  for (let seed = 0; seed < 30; seed++) {
    let s = B.createGame(d, d, { seed, autoSetup: false });
    for (let p of s.players) assert.ok(p.hand.includes(card("Charmander")));
  }
  let [s, p, q] = fixture([{ ...hit, name: "Charmander" }], ["Ralts"]);
  s.turn = 1;
  assert.equal(p.currentEnergy, null);
  assert.equal(legal(s, "attack").length, 0);
  p.hand = [card("Charmeleon")];
  q.hand = [card("Kirlia")];
  assert.equal(legal(s, "evolve").length, 0);
  act(s, "endTurn");
  assert.ok(q.currentEnergy);
  assert.equal(legal(s, "evolve").length, 0);
  act(s, "endTurn");
  act(s, "evolve");
  assert.equal(p.active.card.name, "Charmeleon");
  assert.ok(s.log.includes(`${p.name} 将 Charmander 进化为 Charmeleon`));
  assert.ok(B.canPayCost(["Fire", "Water"], ["Colorless", "Fire"]));
  assert.ok(!B.canPayCost(["Fire", "Water"], ["Fire", "Fire"]));
});
test("choose a bench target even when Active is legal", () => {
  const [s, p, q] = fixture([hit], [hit, hit, hit]);
  p.active.card = card("A1-071");
  p.active.energies = [...p.active.card.attacks[0].cost];
  assert.equal(B.applyAction(s, { type: "attack", attackIndex: 0, targetBench: 2 }), false);
  act(s, "attack", { attackIndex: 0, targetBench: 1 });
  assert.deepEqual([q.active, ...q.bench].map(x => x.damage), [0, 0, 50]);
  assert.ok(s.log.some(line => line.includes("使用 Water Arrow，造成 50 点伤害")));
});
test("typed discards, discard all and spelled-out energy costs", () => {
  for (const [id, type, remaining] of [
    ["B1-036", "Fire", ["Fire", "Water"]],
    ["A3b-027", "Lightning", []],
  ]) {
    const [s, p] = fixture();
    p.active.card = card(id);
    p.active.energies = [type, type, "Water"];
    act(s, "attack");
    assert.deepEqual(p.active.energies, remaining);
  }
  const [s, p, q] = fixture([hit]);
  p.active.card = { ...hit, attacks: [{ name: "Scale", cost: [],
    effect: "This attack does 20 damage for each Lightning Energy attached to this Pokémon." }] };
  p.active.energies = ["Lightning", "Water"];
  act(s, "attack");
  assert.equal(q.active.damage, 20);
});
test("weakness, ex, Mega, empty board", () => {
  let [s, p, q] = fixture([hit], ["Bulbasaur"]);
  act(s, "attack");
  assert.equal(q.active.damage, 50);
  for (let [name, points] of [
    ["Mewtwo ex", 2],
    ["Mega Pinsir ex", 3],
    ["Ralts", 1],
  ]) {
    let [s, p, q] = fixture(
      [hit],
      name === "Ralts" ? [name] : [name, "Voltorb"],
    );
    q.active.damage = q.active.card.hp - 10;
    act(s, "attack");
    assert.equal(p.points, points);
    assert.ok(s.log.includes(`${name} 被击倒（${p.name} +${points} 分，共 ${points}/3）`));
    assert.equal(s.endReason, [null, "对手场上无可用宝可梦", null, "达到 3 分获胜"][points]);
    assert.equal(s.winner, points === 2 ? null : 0);
  }
});
test("Dual Impact checks both types once, including the Stadium bonus", () => {
  for (const [target, stadium, expected] of [
    ["Snorlax", false, 120], ["Passimian ex", false, 120],
    ["Mewtwo ex", false, 100], ["Mewtwo ex", true, 140],
  ]) {
    const [s, p, q] = fixture(["C1-056"], [target]);
    if (stadium) train(s, "Peculiar Plaza");
    p.active.energies = ["Psychic", "Psychic", "Water"];
    act(s, "attack");
    assert.equal(q.active.damage, expected, target);
  }
});
test("secondary typing counts on the Bench, on defense and for Psy Shadow and Diantha", () => {
  const [s, p, q] = fixture(["Ralts", "Ralts"], ["Snorlax"]);
  p.active.card = card("B3-106");
  p.bench[0].card = card("C1-042");
  p.active.energies = ["Darkness"];
  act(s, "attack");
  assert.equal(q.active.damage, 30);
  for (const [target, expected] of [["C1-056", 40], ["Mewtwo ex", 10]]) {
    const [s, p, q] = fixture(["A2-044"], [target]);
    p.active.energies = ["Water"];
    act(s, "attack");
    assert.equal(q.active.damage, expected);
  }
  const [game, player] = fixture(["Fennekin", "Ralts"]);
  player.bench[0].card = card("A1-132");
  player.hand = [card("C2-014")];
  train(game, "Rare Candy");
  assert.equal(player.active.card.id, "C2-014");
  player.active.energies = ["Psychic"];
  act(game, "useAbility", { source: 0 });
  assert.deepEqual(player.active.energies, ["Psychic", "Psychic"]);
  player.active.damage = 100;
  train(game, "Diantha");
  assert.equal(player.active.damage, 10);
  assert.deepEqual(player.active.energies, []);
});
test("Fighting bonuses apply to Mega Mewtwo X even with Psychic-only energy", () => {
  const [s, p, q] = fixture(["C1-056", "Ralts"], ["C1-056"]);
  p.bench[0].card = card("A2-092");
  p.active.energies = ["Psychic", "Psychic", "Psychic"];
  train(s, "Korrina");
  act(s, "attack");
  assert.equal(q.active.damage, 150);
});
test("all Mega printings award three points regardless of stage", () => {
  const megas = C.filter(c => c.mega);
  assert.equal(megas.length, 188);
  for (const c of megas) {
    const [s, p, q] = fixture([hit], ["Ralts", "Voltorb"]);
    q.active.card = c;
    q.active.damage = c.hp - 10;
    act(s, "attack");
    assert.equal(p.points, 3, c.id);
    assert.equal(s.winner, 0, c.id);
  }
});
test("v5 energy symbols attach and discard exactly the listed types", () => {
  for (const [id, initial, expected, attackIndex] of [
    ["C1-043", ["Lightning", "Water", "Lightning"], ["Water"], 1],
    ["B2b-052", ["Grass"], ["Grass", "Water", "Lightning"], 0],
    ["B2b-053", ["Water", "Lightning", "Grass"], ["Grass"], 0],
    ["A4-149", ["Water", "Lightning", "Fire", "Metal"], ["Metal"], 0],
  ]) {
    const [s, p] = fixture();
    p.active.card = card(id);
    p.active.energies = initial;
    act(s, "attack", { attackIndex });
    assert.deepEqual(p.active.energies, expected, id);
  }
});
test("B4 fossil Items become 40 HP Basics and evolve", () => {
  for (const [name, evolution] of [["Claw Fossil", "Anorith"], ["Root Fossil", "Lileep"]]) {
    const [s, p] = fixture();
    p.hand = [card(name), card(evolution)];
    act(s, "playBasic");
    assert.equal(p.bench[0].isFossil, true);
    assert.equal(p.bench[0].card.hp, 40);
    s.turn += 2;
    act(s, "evolve", { target: 0 });
    assert.equal(p.bench[0].card.name, evolution);
  }
});
test("simultaneous victory conditions and silent logging", () => {
  const [s, p, q] = fixture([hit], [hit]);
  s.silent = true;
  const before = [...s.log];
  p.points = q.points = 1;
  p.active.damage = q.active.damage = hit.hp - 10;
  q.active.tool = card("Rocky Helmet");
  act(s, "attack");
  assert.equal(s.winner, null);
  assert.equal(s.endReason, "双方同时达成胜利条件，平局");
  assert.deepEqual(s.log, before);
});
test("Research, Ball, Rare Candy, same-turn prevention", () => {
  let [s, p] = fixture(["Ralts"]);
  p.deck = [card("Voltorb"), card("Potion"), card("Potion")];
  train(s, "Professor's Research");
  assert.equal(p.hand.length, 2);
  train(s, "Poké Ball");
  assert.equal(p.hand.length, 3);
  p.hand = [card("Rare Candy"), card("A1-132")];
  p.active.playedTurn = 3;
  assert.equal(legal(s, "playTrainer").length, 0);
  p.active.playedTurn = 0;
  act(s, "playTrainer");
  assert.equal(p.active.card.name, "Gardevoir");
});
test("Misty and deterministic flips", () => {
  for (let seed of [1, 7, 8]) {
    let [s, p] = fixture(["Manaphy"]);
    s.seed = seed;
    train(s, "Misty");
    assert.deepEqual(
      p.active.energies,
      Array(seed === 1 ? 0 : seed === 7 ? 2 : 1).fill("Water"),
    );
  }
});
test("Sabrina human selection, Cyrus, promotion continuation", () => {
  let [s, p, q] = fixture([hit], ["Voltorb", "Mewtwo ex", "Ralts"]);
  train(s, "Sabrina");
  assert.equal(s.promotePlayer, 1);
  act(s, "promote", { benchIndex: 1 });
  assert.ok(s.log.includes(`${q.name} 派出 Ralts 上场`));
  assert.equal(q.active.card.name, "Ralts");
  assert.equal(s.turn, 3);
  q.bench[0].damage = 120;
  p.supporterPlayed = false;
  train(s, "Cyrus");
  assert.equal(q.active.card.name, "Mewtwo ex");
  act(s, "attack");
  assert.equal(s.phase, "promote");
  act(s, "promote", { benchIndex: 0 });
  assert.equal(s.turn, 4);
});
test("Cape, Helmet, Leaf", () => {
  let [s, p, q] = fixture([hit, "Ralts"]);
  train(s, "Giant Cape");
  assert.equal(B.effectiveMaxHp(s, 0, p.active), hit.hp + 20);
  q.active.tool = card("Rocky Helmet");
  act(s, "attack");
  assert.equal(p.active.damage, 20);
  act(s, "endTurn");
  train(s, "Leaf");
  assert.equal(B.effectiveRetreat(s, 0, p.active), 0);
  act(s, "retreat");
  assert.equal(p.active.card.name, "Ralts");
});
test("Pikachu ex, Moltres ex, Gardevoir, Greninja, Darkrai ex", () => {
  let [s, p, q] = fixture(["A1-096", "Voltorb", "Ralts", "Zapdos ex"]);
  p.active.energies = ["Lightning", "Lightning"];
  act(s, "attack");
  assert.equal(q.active.damage, 60);
  [s, p, q] = fixture(["A1-047", "Charmander"]);
  p.active.energies = ["Fire"];
  s.seed = 7;
  act(s, "attack");
  assert.equal(p.bench[0].energies.length, 2);
  [s, p, q] = fixture(["Mewtwo ex", "Ralts", "Voltorb"], ["Ralts", "Voltorb"]);
  p.bench[0].card = card("A1-132");
  p.bench[1].card = card("A1-089");
  act(s, "useAbility", { source: 0 });
  assert.deepEqual(p.active.energies, ["Psychic"]);
  act(s, "useAbility", { source: 1, target: 0 });
  assert.equal(q.bench[0].damage, 20);
  assert.equal(legal(s, "useAbility").length, 0);
  p.active.card = card("Darkrai ex");
  p.currentEnergy = "Darkness";
  act(s, "attachEnergy", { target: "active" });
  assert.equal(q.active.damage, 20);
});
test("Combust takes one discarded Fire once and avoids unnecessary recoil", () => {
  const [s, p] = fixture(["Eevee"]);
  p.hand.push(card("Flareon ex"));
  act(s, "evolve");
  p.active.energies = ["Fire", "Water"];
  p.discardEnergy = ["Water"];
  assert.equal(legal(s, "useAbility").length, 0);
  p.discardEnergy.push("Fire", "Fire");
  p.active.damage = p.active.card.hp - 20;
  assert.equal(legal(s, "useAbility").length, 0);
  p.active.damage = 0;
  assert.equal(B.chooseAiAction(s).type, "useAbility");
  act(s, "useAbility");
  assert.deepEqual(p.discardEnergy, ["Water", "Fire"]);
  assert.deepEqual(p.active.energies, ["Fire", "Water", "Fire"]);
  assert.equal(p.active.damage, 20);
  assert.equal(legal(s, "useAbility").length, 0);
  p.active.abilityUsed = false;
  assert.equal(B.chooseAiAction(s).type, "attack");
});
test("Happy Ribbon draws immediately on evolution from hand", () => {
  const [s, p] = fixture(["Eevee"]);
  p.hand.push(card("Sylveon ex"));
  p.deck = [card("Potion"), card("Red")];
  act(s, "evolve");
  assert.deepEqual(p.hand, [card("Red"), card("Potion")]);
  assert.equal(legal(s, "useAbility").length, 0);
});
test("Offload Pass moves only Fighting on an opposing attack KO", () => {
  const [s, , q] = fixture([hit], ["Passimian ex", "Ralts", "Mewtwo ex"]);
  q.active.energies = ["Fighting", "Water", "Fighting"];
  q.active.damage = q.active.card.hp - 10;
  act(s, "attack");
  assert.equal(s.phase, "promote");
  assert.deepEqual(q.bench[1].energies, ["Fighting", "Fighting"]);
  assert.deepEqual(q.discardEnergy, ["Water"]);
  const [t, , foe] = fixture([hit], ["Passimian ex", "Ralts"]);
  foe.active.energies = ["Fighting"];
  foe.active.damage = foe.active.card.hp - 10;
  foe.active.status = ["Poisoned"];
  act(t, "endTurn");
  assert.deepEqual(foe.discardEnergy, ["Fighting"]);
  assert.deepEqual(foe.active.energies, []);
});
test("Dark Chase requires Active and picks a damaged target for a KO once", () => {
  const [s, p, q] = fixture(["Eevee", "Eevee"], [hit, hit, hit, hit]);
  p.hand = [card("Umbreon ex"), card("Umbreon ex")];
  act(s, "evolve", { target: "active" });
  act(s, "evolve", { target: 0 });
  assert.equal(legal(s, "useAbility").length, 0);
  q.bench[1].damage = 10;
  q.bench[2].damage = 100;
  p.active.energies = ["Darkness", "Darkness"];
  assert.deepEqual(legal(s, "useAbility").map(a => [a.source, a.target]), [["active", 1], ["active", 2]]);
  const chosen = B.chooseAiAction(s);
  assert.deepEqual(chosen, { type: "useAbility", source: "active", target: 2 });
  assert.ok(B.applyAction(s, chosen));
  assert.equal(q.active.damage, 100);
  assert.equal(legal(s, "useAbility").length, 0);
});
test("conditional attacks require poison, the named opponent or a prior relay", () => {
  for (const [name, base] of [["B1-162", 50], ["A4a-048", 40], ["A3b-032", 30]]) {
    const [s, p, q] = fixture();
    p.active.card = card(name);
    p.active.energies = ["Darkness", "Darkness"];
    q.active.card = { ...hit, weakness: null };
    act(s, "attack");
    assert.equal(q.active.damage, base);
    if (name === "A3b-032") {
      act(s, "endTurn");
      act(s, "attack");
      assert.equal(q.active.damage, 120);
    }
  }
});
test("checkup, paralysis, sleep, confusion, turn limit", () => {
  let [s, p, q] = fixture([hit], [hit]);
  p.active.status = ["Poisoned", "Burned", "Asleep"];
  q.active.status = ["Paralyzed"];
  s.seed = 7;
  assert.equal(legal(s, "attack").length, 0);
  act(s, "endTurn");
  assert.equal(p.active.damage, 30);
  assert.deepEqual(p.active.status, ["Poisoned"]);
  assert.equal(legal(s, "attack").length, 0);
  act(s, "endTurn");
  assert.deepEqual(q.active.status, []);
  p.active.status = ["Confused"];
  s.seed = 1;
  act(s, "attack");
  assert.equal(q.active.damage, 0);
  assert.equal(p.active.damage, 40);
  s.turn = 60;
  act(s, "endTurn");
  assert.equal(s.phase, "ended");
  assert.equal(s.winner, null);
  assert.equal(s.endReason, "达到 60 回合平局");
  assert.ok(s.log.includes(`${q.name} 结束回合`));
});
test("all Trainer printings can be evaluated", () => {
  for (let c of C.filter((c) => c.category === "Trainer")) {
    let [s, p] = fixture(["Ralts", "Manaphy"], ["Voltorb", "Ralts"]);
    p.hand = [c];
    let r = B.getLegalActions(s).find((r) => r.handIndex === 0);
    if (r) assert.ok(B.applyAction(s, r));
  }
});
test("AI legal actions, board invariants and deterministic simulation", () => {
  for (let [a, b] of [
    [pika, psy],
    [fire, dark],
  ]) {
    for (let seed = 0; seed < 5; seed++) {
      let s = B.createGame(a, b, { seed, autoSetup: true });
      let steps = 0;
      while (s.phase !== "ended") {
        assert.ok(++steps < 1000);
        for (let p of s.players) {
          assert.ok(p.active && p.bench.length <= 3);
          for (let x of [p.active, ...p.bench])
            assert.ok(
              x.damage >= 0 &&
                x.damage < B.effectiveMaxHp(s, s.players.indexOf(p), x),
            );
        }
        assert.ok(B.applyAction(s, B.chooseAiAction(s)));
      }
    }
    let t = performance.now(),
      stats = B.simulateMatchup(a, b),
      ms = performance.now() - t;
    console.log(a.name, b.name, ms.toFixed(2) + " ms", stats);
    assert.deepEqual(stats, B.simulateMatchup(a, b));
    assert.equal(stats.winsA + stats.winsB + stats.draws, 30);
    assert.ok(stats.avgTurns >= 2 && stats.avgTurns < 45);
    assert.ok(stats.winRateA > 0 && stats.winRateA < 1);
  }
});

test("browser global, empty deck and fossils", () => {
  const context = { window: {} };
  require("node:vm").runInNewContext(
    require("node:fs").readFileSync(require.resolve("./battle"), "utf8"),
    context,
  );
  assert.deepEqual(Object.keys(context.window.Battle), Object.keys(B));
  let [s, p, q] = fixture(["Voltorb"]);
  p.deck = [];
  q.deck = [];
  p.hand = [card("Old Amber")];
  act(s, "playBasic");
  let f = p.bench[0];
  assert.equal(f.isFossil, true);
  assert.equal(B.effectiveMaxHp(s, 0, f), 40);
  assert.equal(B.effectiveRetreat(s, 0, f), Infinity);
  p.currentEnergy = "Fire";
  act(s, "attachEnergy", { target: "active" });
  act(s, "retreat");
  act(s, "discardFossil");
  for (const action of ["派出 Old Amber 到备战区", "为 Voltorb 贴附 1 个火能量",
    "撤退 Voltorb，换上 Old Amber", "弃置化石 Old Amber"])
    assert.ok(s.log.includes(`${p.name} ${action}`));
  assert.equal(p.active.card.name, "Voltorb");
  assert.equal(q.points, 0);
  act(s, "endTurn");
  assert.equal(s.turn, 4);
  assert.equal(q.hand.length, 0);
});
test("Giratina ends turn, Plazas reduce retreat, Poncho prevents snipe", () => {
  let [s, p, q] = fixture(["Giratina ex", "Voltorb"], ["Ralts", "Voltorb"]);
  train(s, "Peculiar Plaza");
  assert.equal(B.effectiveRetreat(s, 0, p.active), 0);
  p.bench[0].card = card("A1-089");
  q.bench[0].tool = card("Protective Poncho");
  act(s, "useAbility", { source: 0, target: 0 });
  assert.equal(q.bench[0].damage, 0);
  act(s, "useAbility", { source: "active" });
  assert.equal(s.turn, 4);
  assert.deepEqual(p.active.energies, ["Psychic"]);
});
test("C1/C2 meta trainers: Light Ball, Eviolite, Small Balloon, Canari, Serena's Choice, Deceptive Needle", () => {
  let [s, p, q] = fixture(["C1-043", "Voltorb"], ["Ralts", "Voltorb"]);
  p.active.tool = card("Light Ball");
  p.active.energies = ["Lightning"];
  q.active.card = { ...hit, stage: "Basic", weakness: null };
  q.active.tool = card("Eviolite");
  assert.equal(B.effectiveRetreat(s, 0, p.active), 1);
  p.bench[0].tool = card("Small Balloon");
  assert.equal(B.effectiveRetreat(s, 0, p.bench[0]), 0);
  act(s, "attack", { attackIndex: 0 });
  // Pika Punch 30 + Light Ball 30 - Eviolite 20 = 40.
  assert.equal(q.active.damage, 40);
  let [s2, p2, q2] = fixture(["A2-110"], ["Ralts"]);
  p2.deck = [card("Voltorb"), card("Voltorb"), card("Potion")];
  train(s2, "Canari");
  assert.equal(p2.hand.filter((c) => c.name === "Voltorb").length, 2);
  let [s3, p3, q3] = fixture(["A2-110"], ["Ralts"]);
  p3.active.tool = card("Deceptive Needle");
  p3.deck = [card("Potion"), card("Voltorb"), card("Professor's Research")];
  train(s3, "Serena's Choice");
  assert.equal(p3.hand.length, 1);
  assert.equal(p3.deck.length, 2);
  act(s3, "endTurn");
  assert.equal(q3.active.damage, 10);
});
test("all attack printings execute without invalid damage", () => {
  let n = 0;
  for (let c of C)
    for (let [attackIndex, m] of (c.attacks || []).entries()) {
      let [s, p] = fixture(["Ralts", "Voltorb"], ["Ralts", "Voltorb"]);
      p.active.card = c;
      p.active.energies = [...(m.cost || [])];
      const before = s.players.flatMap(p => [p.active, ...p.bench]);
      act(s, "attack", { attackIndex });
      assert(before.every(x => Number.isFinite(x.damage) && x.damage >= 0), c.id);
      assert(!s.log.some(line => /NaN|Infinity/.test(line)), c.id);
      for (let player of s.players)
        for (let x of [player.active, ...player.bench])
          if (x)
            assert.ok(
              Number.isFinite(x.damage) &&
                x.damage >= 0 &&
                !x.energies.includes(undefined),
              c.id,
            );
      n++;
    }
  assert.equal(C.length, 4709);
  assert.equal(n, 4435);
  console.log(n, "attack printings");
});
let start = performance.now();
B.simulateMatchup(pika, psy, { games: 40 });
console.log("40 games:", (performance.now() - start).toFixed(2), "ms");
console.log(passed + " tests passed");
