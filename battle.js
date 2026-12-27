(function () {
  "use strict";
  // Rare Candy must also work when the deck omits every intermediate card.

  const roots = {
    Tinkatuff: "Tinkatink",
    Ivysaur: "Bulbasaur",
    Metapod: "Caterpie",
    Kakuna: "Weedle",
    Gloom: "Oddish",
    Weepinbell: "Bellsprout",
    Charmeleon: "Charmander",
    Wartortle: "Squirtle",
    Poliwhirl: "Poliwag",
    Omanyte: "Helix Fossil",
    Frogadier: "Froakie",
    Eelektrik: "Tynamo",
    Kadabra: "Abra",
    Haunter: "Gastly",
    Kirlia: "Ralts",
    Machoke: "Machop",
    Graveler: "Geodude",
    Kabuto: "Dome Fossil",
    Nidorina: "Nidoran♀",
    Nidorino: "Nidoran♂",
    Dragonair: "Dratini",
    Pidgeotto: "Pidgey",
    Staravia: "Starly",
    Pawmo: "Pawmi",
    Trumbeak: "Pikipek",
    Servine: "Snivy",
    Floette: "Flabébé",
    Whirlipede: "Venipede",
    Grotle: "Turtwig",
    Monferno: "Chimchar",
    Piloswine: "Swinub",
    Prinplup: "Piplup",
    Magneton: "Magnemite",
    Luxio: "Shinx",
    Togetic: "Togepi",
    Dusclops: "Duskull",
    Rhydon: "Rhyhorn",
    Cranidos: "Skull Fossil",
    Shieldon: "Armor Fossil",
    Gabite: "Gible",
    Porygon2: "Porygon",
    Pupitar: "Larvitar",
    Golbat: "Zubat",
    Floragato: "Sprigatito",
    Dartrix: "Rowlet",
    Steenee: "Bounsweet",
    Fletchinder: "Fletchling",
    Torracat: "Litten",
    Brionne: "Popplio",
    "Alolan Graveler": "Alolan Geodude",
    Charjabug: "Grubbin",
    Cosmoem: "Cosmog",
    Gurdurr: "Timburr",
    "Hakamo-o": "Jangmo-o",
    Krokorok: "Sandile",
    Lairon: "Aron",
    Herdier: "Lillipup",
    Vanillish: "Vanillite",
    Bayleef: "Chikorita",
    Skiploom: "Hoppip",
    Quilava: "Cyndaquil",
    Seadra: "Horsea",
    Croconaw: "Totodile",
    Flaaffy: "Mareep",
    Klang: "Klink",
    Silcoon: "Wurmple",
    Cascoon: "Wurmple",
    Nuzleaf: "Seedot",
    Thwackey: "Grookey",
    Combusken: "Torchic",
    Lampent: "Litwick",
    Lombre: "Lotad",
    Palpitoad: "Tympole",
    Tirtouga: "Cover Fossil",
    Gothorita: "Gothita",
    Archen: "Plume Fossil",
    Carkol: "Rolycoly",
    Zweilous: "Deino",
    Morgrem: "Impidimp",
    Doublade: "Honedge",
    Corvisquire: "Rookidee",
    Sliggoo: "Goomy",
    Loudred: "Whismur",
    Duosion: "Solosis",
    Quilladin: "Chespin",
    Spewpa: "Scatterbug",
    Raboot: "Scorbunny",
    Marshtomp: "Mudkip",
    Amaura: "Sail Fossil",
    Boldore: "Roggenrola",
    Tyrunt: "Jaw Fossil",
    "Galarian Linoone": "Galarian Zigzagoon",
    Shelgon: "Bagon",
    Vigoroth: "Slakoth",
    Dolliv: "Smoliv",
    Crocalor: "Fuecoco",
    Quaxwell: "Quaxly",
    Arctibax: "Frigibax",
    Primeape: "Mankey",
    Fraxure: "Axew",
    Grovyle: "Treecko",
    Swadloon: "Sewaddle",
    Pignite: "Tepig",
    Drizzile: "Sobble",
    Hattrem: "Hatenna",
    Vibrava: "Trapinch",
    Naclstack: "Nacli",
    Bisharp: "Pawniard",
    "Hisuian Sliggoo": "Goomy",
    Ursaring: "Teddiursa",
    Lileep: "Root Fossil",
    Sealeo: "Spheal",
    Dewott: "Oshawott",
    Anorith: "Claw Fossil",
    Metang: "Beldum",
    Dipplin: "Applin",
    Tranquill: "Pidove",
    Braixen: "Fennekin",
    "Team Rocket's Tinkatuff": "Team Rocket's Tinkatink",
    Drakloak: "Dreepy",
  };

  const typeZh = { Grass: "草", Fire: "火", Water: "水", Lightning: "雷", Psychic: "超", Fighting: "斗", Darkness: "恶", Metal: "钢" };
  const types = {
    G: "Grass",
    R: "Fire",
    W: "Water",
    L: "Lightning",
    P: "Psychic",
    F: "Fighting",
    D: "Darkness",
    M: "Metal",
    C: "Colorless",
  };
  const hasType = (c, t) => !!t && (c.type === t || c.type2 === t);
  const energyTokens = text => [...text.matchAll(/\{([GRWLPFDMC])\}/g)].map(m => types[m[1]]);
  const pokemon = (c) => c.category === "Pokemon",
    basic = (c) => pokemon(c) && c.stage === "Basic",
    fossil = (c) => c.trainerType === "Item" && /40-HP Basic/.test(c.effect);
  const ex = (c) => c.suffix === "EX" || / ex$/.test(c.name),
    mega = (c) => c.mega || /^Mega .* ex$/.test(c.name);
  const slots = (p) => [p.active, ...p.bench].filter(Boolean),
    at = (p, t) => (t === "active" ? p.active : p.bench[t]),
    key = (i) => (i ? i - 1 : "active");
  const tool = (x) => x.tool?.name,
    has = (x, n) => x.card.abilities?.some((a) => a.name === n),
    attacks = (x) => [
      ...(x.card.attacks || []),
      ...(tool(x) === "Memory Light"
        ? x.stack.flatMap((c) => c.attacks || [])
        : []),
    ];
  const count = (a, t) => a.filter((e) => e === t).length,
    heal = (x, n) => (x.damage = Math.max(0, x.damage - n));
  function random(s) {
    let t = (s.seed = (s.seed + 0x6d2b79f5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const index = (s, a) => Math.floor(random(s) * a.length),
    pick = (s, a) => a[index(s, a)],
    flip = (s) => random(s) < 0.5;
  function shuffle(s, a) {
    for (let i = a.length - 1; i > 0; i--) {
      let j = Math.floor(random(s) * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function log(s, msg) {
    if (!s.silent) s.log.push(msg);
  }
  function draw(p, n = 1) {
    while (n-- > 0 && p.deck.length && p.hand.length < 10)
      p.hand.push(p.deck.pop());
  }
  function slot(c, playedTurn) {
    let isFossil = fossil(c);
    return {
      card: isFossil
        ? {
            ...c,
            category: "Pokemon",
            stage: "Basic",
            hp: 40,
            type: "Colorless",
            attacks: [],
            abilities: [],
          }
        : c,
      original: isFossil ? c : null,
      isFossil,
      playedTurn,
      stack: [],
      energies: [],
      damage: 0,
      status: [],
      tool: null,
      abilityUsed: false,
    };
  }
  function createGame(a, b, o = {}) {
    let s = {
      seed: o.seed ?? 1,
      humanPlayers: o.humanPlayers ?? [],
      silent: o.silent,
      log: [],
      turn: 0,
      current: 0,
      phase: "setup",
      winner: null,
      endReason: null,
      promotePlayer: null,
      stadium: null,
    };
    s.players = [a, b].map((d) => {
      if (d.cards.length !== 20 || !d.cards.some(basic))
        throw Error("Deck requires 20 cards and a Basic Pokémon");
      let energyTypes = d.energyTypes?.length
        ? [...d.energyTypes]
        : [
            ...new Set(
              d.cards
                .flatMap((c) => c.attacks?.flatMap((a) => a.cost || []) || [])
                .filter((t) => t !== "Colorless"),
            ),
          ];
      if (!energyTypes.length) energyTypes = ["Fire"];
      let deck = [...d.cards];
      do shuffle(s, deck);
      while (!deck.slice(-5).some(basic));
      return {
        name: d.name,
        deck,
        hand: deck.splice(-5),
        discard: [],
        discardEnergy: [],
        active: null,
        bench: [],
        points: 0,
        energyTypes,
        currentEnergy: null,
        nextEnergy: pick(s, energyTypes),
        setupDone: false,
        discount: 0,
        buffs: [],
      };
    });
    for (let i = 0; i < 2; i++)
      if (o.autoSetup || (!s.humanPlayers.includes(i) && o.autoSetup !== false))
        autoSetupPlayer(s, i);
    return s;
  }
  function setupPlace(s, i, h) {
    let p = s.players[i];
    if (
      s.phase !== "setup" ||
      p.setupDone ||
      p.bench.length >= 3 ||
      !p.hand[h] ||
      !basic(p.hand[h])
    )
      return false;
    let x = slot(p.hand.splice(h, 1)[0], 0);
    if (p.active) p.bench.push(x);
    else p.active = x;
    return true;
  }
  function finishSetup(s, i) {
    let p = s.players[i];
    if (s.phase !== "setup" || !p.active || p.setupDone) return false;
    p.setupDone = true;
    if (s.players.every((p) => p.setupDone)) start(s);
    return true;
  }
  function best(a, f) {
    let value = -Infinity,
      result;
    for (let x of a) {
      let n = f(x);
      if (n > value) {
        value = n;
        result = x;
      }
    }
    return result;
  }
  function autoSetupPlayer(s, i) {
    let p = s.players[i];
    while (p.bench.length < 3) {
      let c = best(
        p.hand.filter(basic),
        (c) =>
          c.hp +
          (c.attacks?.[0]?.name === "Circle Circuit" ? 60 : 0) +
          (/Inferno Dance|Oceanic Gift|Metallic Turbo/.test(
            c.attacks?.[0]?.name,
          )
            ? 150
            : 0) -
          10 * (c.retreat || 0),
      );
      if (!c || !setupPlace(s, i, p.hand.indexOf(c))) break;
    }
    return finishSetup(s, i);
  }
  function start(s) {
    if (s.turn >= 60) {
      s.phase = "ended";
      s.winner = null;
      s.endReason = "达到 60 回合平局";
      return;
    }
    s.current = s.turn++ % 2;
    s.phase = "main";
    let p = s.players[s.current];
    draw(p);
    p.currentEnergy = s.turn === 1 ? null : p.nextEnergy;
    p.nextEnergy = pick(s, p.energyTypes);
    Object.assign(p, {
      supporterPlayed: false,
      stadiumPlayed: false,
      stadiumUsed: false,
      retreated: false,
      discount: 0,
      buffs: [],
      shield: null,
    });
    for (let x of slots(p)) x.abilityUsed = false;
    log(s, "回合 " + s.turn + " · " + p.name);
  }
  function canPayCost(e, c = []) {
    if (e.length < c.length) return false;
    let pool = e.slice();
    for (let t of c)
      if (t !== "Colorless") {
        let i = pool.indexOf(t);
        if (i < 0) return false;
        pool.splice(i, 1);
      }
    return true;
  }
  function effectiveRetreat(s, i, x) {
    if (x.isFossil) return Infinity;
    let c = x.card;
    if (c.stage === "Stage2" && tool(x) === "Big Air Balloon") return 0;
    return Math.max(
      0,
      (c.retreat || 0) -
        s.players[i].discount -
        (tool(x) === "Inflatable Boat" && hasType(c, "Water") ? 1 : 0) -
        (tool(x) === "Small Balloon" && basic(c) ? 1 : 0) -
        (s.stadium?.name === "Peculiar Plaza" && hasType(c, "Psychic") ? 2 : 0),
    );
  }
  function effectiveMaxHp(s, i, x) {
    return (
      Number(x.card.hp) +
      (tool(x) === "Giant Cape"
        ? 20
        : tool(x) === "Leaf Cape" && hasType(x.card, "Grass")
          ? 30
          : 0) +
      (basic(x.card) && s.stadium?.name === "Starting Plains" ? 20 : 0)
    );
  }
  const hp = (s, i, x) => effectiveMaxHp(s, i, x) - x.damage;
  function condition(x, n) {
    if (tool(x) === "Steel Apron" && hasType(x.card, "Metal")) return;
    if (["Paralyzed", "Confused", "Asleep"].includes(n))
      x.status = x.status.filter((t) => ["Poisoned", "Burned"].includes(t));
    if (!x.status.includes(n)) x.status.push(n);
  }
  function attach(s, i, x, t) {
    let p = s.players[i];
    x.energies.push(t);
    if (t === "Darkness" && has(x, "Nightmare Aura"))
      s.players[1 - i].active.damage += 20;
    if (t === "Psychic" && has(x, "Lunar Plumage")) heal(x, 20);
    if (x === p.active && has(x, "Comatose")) condition(x, "Asleep");
  }
  function drop(p, x, n, t) {
    while (n-- > 0 && x.energies.length) {
      let j = t ? x.energies.indexOf(t) : x.energies.length - 1;
      if (j < 0) break;
      p.discardEnergy.push(...x.energies.splice(j, 1));
    }
  }
  function loseTool(p, x) {
    if (x.tool) p.discard.push(x.tool);
    x.tool = null;
  }
  function switchIn(p, j) {
    let x = p.active;
    p.active = p.bench[j];
    if (x) {
      x.status = [];
      x.cantAttackTurn = 0;
      p.bench[j] = x;
    } else p.bench.splice(j, 1);
  }
  function remove(p, x, back = false) {
    (back ? p.hand : p.discard).push(...x.stack, x.original || x.card);
    loseTool(p, x);
    drop(p, x, Infinity);
    if (x === p.active) p.active = null;
    else p.bench.splice(p.bench.indexOf(x), 1);
  }
  function strength(x) {
    return (
      (x.card.hp - x.damage) / 3 +
      Math.max(
        0,
        ...attacks(x).map(
          (a) =>
            (parseInt(a.damage) || 0) *
            (canPayCost(x.energies, a.cost) ? 1 : 0.15),
        ),
      ) +
      x.energies.length * 8
    );
  }
  function preferred(p) {
    return p.bench.indexOf(best(p.bench, strength));
  }
  // Continue the interrupted action after resolving all mandatory promotions.
  function resolve(s, next = "main", attacker = null) {
    for (let i = 0; i < 2; i++) {
      let p = s.players[i],
        q = s.players[1 - i];
      for (let x of slots(p))
        if (hp(s, i, x) <= 0) {
          let hit = attacker && i !== s.current && x.hit;
          if (hit) {
            if (p.lastKO?.turn !== s.turn) p.lastKO = { turn: s.turn, cards: [] };
            p.lastKO.cards.push(x.card);
          }
          if (hit && s.mittens) draw(q);
          if (hit && x === p.active && has(x, "Offload Pass") && p.bench.length) {
            const receiver = p.bench[preferred(p)];
            receiver.energies.push(...x.energies.filter(t => t === "Fighting"));
            x.energies = x.energies.filter(t => t !== "Fighting");
          }
          if (
            hit &&
            tool(x) === "Electrical Cord" &&
            x === p.active &&
            hasType(x.card, "Lightning")
          )
            for (let y of p.bench.slice(0, 2)) {
              let j = x.energies.indexOf("Lightning");
              if (j >= 0) y.energies.push(...x.energies.splice(j, 1));
            }
          const pts = mega(x.card) ? 3 : ex(x.card) ? 2 : 1;
          q.points += pts;
          if (!s.silent) log(s, `${x.card.name} 被击倒（${q.name} +${pts} 分，共 ${q.points}/3）`);
          remove(p, x, hit && tool(x) === "Rescue Scarf");
        }
    }
    let scores = s.players.map(
      (p, i) => Number(p.points >= 3) + Number(!slots(s.players[1 - i]).length),
    );
    if (scores[0] || scores[1]) {
      s.phase = "ended";
      s.winner = scores[0] === scores[1] ? null : Number(scores[1] > scores[0]);
      s.endReason = s.winner === null ? "双方同时达成胜利条件，平局"
        : s.players[s.winner].points >= 3 ? "达到 3 分获胜" : "对手场上无可用宝可梦";
      return;
    }
    for (let i = 0; i < 2; i++) {
      let p = s.players[i];
      if (!p.active) {
        if (p.bench.length > 1 && s.humanPlayers.includes(i)) {
          s.phase = "promote";
          s.promotePlayer = i;
          s.resume = next;
          return;
        }
        switchIn(p, preferred(p));
      }
    }
    s.phase = "main";
    s.promotePlayer = null;
    if (next === "check") checkup(s);
    else if (next === "start") start(s);
  }
  function checkup(s) {
    for (let i = 0; i < 2; i++) {
      let p = s.players[i],
        a = p.active;
      if (i === s.current) {
        if (tool(a) === "Leftovers") heal(a, 10);
        if (has(a, "Legendary Pulse")) draw(p);
        if (tool(a) === "Deceptive Needle" && hasType(a.card, "Darkness") && s.players[1 - i].active)
          s.players[1 - i].active.damage += 10;
      }
      for (let x of slots(p)) {
        if (tool(x) === "Metal Core Barrier" && i !== s.current) loseTool(p, x);
        if (
          tool(x) === "Sitrus Berry" &&
          2 * x.damage >= effectiveMaxHp(s, i, x)
        ) {
          heal(x, 30);
          loseTool(p, x);
        }
        if (tool(x) === "Lum Berry" && x.status.length) {
          x.status = [];
          loseTool(p, x);
        }
      }
      a.status = a.status.filter((t) => {
        if (t === "Poisoned") a.damage += 10;
        if (t === "Burned") a.damage += 20;
        if (t === "Burned" || t === "Asleep") return !flip(s);
        return t !== "Paralyzed" || i !== s.current;
      });
    }
    resolve(s, "start");
  }

  const heals = {
    Potion: 20,
    Erika: 50,
    Lillie: 60,
    "Pokémon Center Lady": 30,
    "Big Malasada": 10,
    "Lucky Ice Pop": 20,
    Diantha: 90,
    Mallow: 999,
    Marlon: 70,
  };
  const searches = {
    "Poké Ball": basic,
    Lisia: (c) => basic(c) && c.hp <= 50,
    Canari: (c) => basic(c) && hasType(c, "Lightning"),
    Serena: mega,
    Gladion: (c) => ["Type: Null", "Silvally"].includes(c.name),
  };
  const boosts = {
    Giovanni: 10,
    Korrina: 30,
    Red: 20,
    Blaine: 30,
    Cynthia: 50,
    Hau: 30,
    "Eevee Bag": 10,
  };
  function bonus(n, x, y) {
    let name = x.card.name;
    return n === "Giovanni" ||
      (n === "Red" && ex(y.card)) ||
      (n === "Korrina" && hasType(x.card, "Fighting") && ex(y.card)) ||
      (n === "Blaine" && ["Ninetales", "Rapidash", "Magmar"].includes(name)) ||
      (n === "Cynthia" && ["Garchomp", "Togekiss"].includes(name)) ||
      (n === "Hau" &&
        ["Decidueye ex", "Incineroar ex", "Primarina ex"].includes(name)) ||
      (n === "Eevee Bag" && x.card.evolveFrom === "Eevee")
      ? boosts[n]
      : 0;
  }
  function ready(s, x) {
    return s.turn >= 3 && x.playedTurn < s.turn;
  }
  function trainerActions(s, i, h, actions) {
    let p = s.players[i],
      q = s.players[1 - i],
      c = p.hand[h],
      n = c.name,
      a = p.active,
      b = q.active;
    const add = (fields = {}) =>
      actions.push({ type: "playTrainer", handIndex: h, ...fields });
    const target = (f) =>
      slots(p).forEach((x, j) => {
        if (f(x)) add({ target: key(j) });
      });
    if (c.trainerType === "Supporter" && p.supporterPlayed) return;
    if (c.trainerType === "Tool") return target((x) => !x.tool);
    if (c.trainerType === "Stadium") {
      if (!p.stadiumPlayed && s.stadium?.name !== n) add();
      return;
    }
    if (heals[n])
      return target((x) => {
        let t = x.card;
        if (
          !x.damage &&
          !(
            x.status.length &&
            ["Pokémon Center Lady", "Big Malasada"].includes(n)
          )
        )
          return false;
        switch (n) {
          case "Erika":
            return hasType(t, "Grass");
          case "Lillie":
            return t.stage === "Stage2";
          case "Diantha":
            return hasType(t, "Psychic") && count(x.energies, "Psychic") >= 2;
          case "Mallow":
            return ["Shiinotic", "Tsareena"].includes(t.name);
          case "Marlon":
            return ["Carracosta", "Jellicent"].includes(t.name);
          case "Big Malasada":
          case "Lucky Ice Pop":
            return x === a;
          default:
            return true;
        }
      });
    switch (n) {
      case "Rare Candy":
        return slots(p).forEach((x, j) => {
          if (ready(s, x) && basic(x.card))
            p.hand.forEach((y, k) => {
              if (
                y.stage === "Stage2" &&
                (roots[y.evolveFrom] ??
                  (y.name === "Tinkaton ex" ? "Tinkatink" : null)) ===
                  x.card.name
              )
                add({ target: key(j), extraIndex: k });
            });
        });
      case "Quick-Grow Extract":
        return target(
          (x) =>
            ready(s, x) &&
            hasType(x.card, "Grass") &&
            p.deck.some(
              (y) => hasType(y, "Grass") && y.evolveFrom === x.card.name,
            ),
        );
      case "Pokémon Communication":
        if (p.deck.some(pokemon))
          p.hand.forEach((y, k) => {
            if (pokemon(y)) add({ extraIndex: k });
          });
        return;
      case "Cyrus":
        return q.bench.forEach((x, j) => {
          if (x.damage) add({ benchIndex: j });
        });
      case "Blue's Provocation":
        if (!slots(p).some((x) => ["Venusaur", "Charizard", "Blastoise", "Pidgeot"].includes(x.card.name)))
          return;
        return q.bench.forEach((_, j) => add({ benchIndex: j }));
      case "Serena's Choice":
        if (!p.deck.length) return;
        break;
      case "Lyra":
        if (a.damage) p.bench.forEach((x, j) => add({ benchIndex: j }));
        return;
      case "Repel":
        if (!basic(b.card)) return;
      case "Sabrina":
        if (!q.bench.length) return;
        break;
      case "Koga":
        if (!["Muk", "Weezing"].includes(a.card.name) || !p.bench.length)
          return;
        break;
      case "Budding Expeditioner":
        if (a.card.name !== "Mew ex" || !p.bench.length) return;
        break;
      case "Ilima":
        return target(
          (x) => p.bench.length && hasType(x.card, "Colorless") && x.damage,
        );
      case "Misty":
        return target((x) => hasType(x.card, "Water"));
      case "Brock":
        return target((x) => ["Golem", "Onix"].includes(x.card.name));
      case "Kiawe":
        return target((x) =>
          ["Alolan Marowak", "Turtonator"].includes(x.card.name),
        );
      case "Volkner":
        return target(
          (x) =>
            p.discardEnergy.includes("Lightning") &&
            ["Electivire", "Luxray"].includes(x.card.name),
        );
      case "Electric Generator":
        return target((x) => x !== a && hasType(x.card, "Lightning"));
      case "Dawn":
      case "Elemental Switch":
        return p.bench.forEach((x, j) =>
          x.energies.forEach((t, k) => {
            if (n === "Dawn" || ["Fire", "Water", "Lightning"].includes(t))
              add({ benchIndex: j, extraIndex: k });
          }),
        );
      case "Flame Patch":
        if (!hasType(a.card, "Fire") || !p.discardEnergy.includes("Fire")) return;
        break;
      case "Squirt Bottle":
        if (!b.energies.includes("Fire")) return;
        break;
      case "Team Rocket Grunt":
      case "Hitting Hammer":
        if (!b.energies.length) return;
        break;
      case "Team Star Grunt":
        if (
          !slots(q).some((x) => x.energies.length && x.card.abilities?.length)
        )
          return;
        break;
      case "Irida":
        if (!slots(p).some((x) => x.damage && x.energies.includes("Water")))
          return;
        break;
      case "Eevee Bag":
        if (slots(p).some((x) => x.card.evolveFrom === "Eevee" && x.damage))
          add({ mode: "heal" });
        break;
    }
    add();
  }
  function getLegalActions(s, i = s.promotePlayer ?? s.current) {
    let p = s.players[i],
      q = s.players[1 - i],
      out = [];
    if (s.phase === "promote")
      return i === s.promotePlayer
        ? p.bench.map((_, benchIndex) => ({ type: "promote", benchIndex }))
        : [];
    if (s.phase !== "main" || s.current !== i) return [];
    let a = p.active,
      all = slots(p);
    p.hand.forEach((c, handIndex) => {
      if (basic(c) || fossil(c)) {
        if (p.bench.length < 3) out.push({ type: "playBasic", handIndex });
      } else if (pokemon(c))
        all.forEach((x, j) => {
          if (
            ready(s, x) &&
            (x.card.name === c.evolveFrom ||
              (x.card.name === "Eevee ex" && c.evolveFrom === "Eevee"))
          )
            out.push({ type: "evolve", handIndex, target: key(j) });
        });
      else trainerActions(s, i, handIndex, out);
    });
    all.forEach((x, j) => {
      let source = key(j);
      if (p.currentEnergy) out.push({ type: "attachEnergy", target: source });
      if (x.isFossil && (j || p.bench.length))
        out.push({ type: "discardFossil", target: source });
      let ab = x.card.abilities?.[0],
        e = ab?.effect || "";
      if (
        x.abilityUsed ||
        !/^Once during your turn/i.test(e) ||
        /when you play/.test(e) ||
        (j && /if this Pokémon is in the Active/.test(e))
      )
        return;
      let use = (target) =>
        out.push({
          type: "useAbility",
          source,
          ...(target == null ? {} : { target }),
        });
      if (ab.name === "Water Shuriken") slots(q).forEach((y, k) => use(key(k)));
      else if (ab.name === "Combust") {
        if (p.discardEnergy.includes("Fire") && hp(s, i, x) > 20) use();
      } else if (ab.name === "Dark Chase") {
        if (x === a) q.bench.forEach((y, k) => { if (y.damage) use(k); });
      } else if (ab.name === "Psy Shadow") {
        if (hasType(a.card, "Psychic")) use("active");
      } else if (
        /take (?:a|1) \{\w\} Energy .*attach it to this Pokémon/i.test(e) ||
        /may draw/i.test(e)
      )
        use();
      else if (/may heal/.test(e))
        all.forEach((y, k) => {
          if (
            y.damage &&
            (!/your Active/.test(e) || !k) &&
            (!/Pokémon ex/.test(e) || (ex(y.card) && y.energies.length)) &&
            (!/\{W\}/.test(e) || hasType(y.card, "Water"))
          )
            use(key(k));
        });
    });
    if (s.stadium?.name === "Mesagoza" && !p.stadiumUsed)
      out.push({ type: "useAbility", source: "stadium" });
    if (!a.status.some((t) => t === "Paralyzed" || t === "Asleep")) {
      if (!p.retreated && a.energies.length >= effectiveRetreat(s, i, a))
        p.bench.forEach((_, benchIndex) =>
          out.push({ type: "retreat", benchIndex }),
        );
      if (s.turn > 1 && a.cantAttackTurn !== s.turn)
        attacks(a).forEach((m, attackIndex) => {
          if (!canPayCost(a.energies, m.cost)) return;
          let e = m.effect || "",
            any = /to 1 of your opponent's Pokémon/.test(e),
            bench = /to 1 of your opponent's Benched/.test(e);
          if (!bench || !q.bench.length)
            out.push({ type: "attack", attackIndex });
          if (any || bench)
            q.bench.forEach((_, targetBench) =>
              out.push({ type: "attack", attackIndex, targetBench }),
            );
        });
    }
    out.push({ type: "endTurn" });
    return out;
  }
  function evolve(s, x, c, fromHand = true) {
    x.stack.push(x.original || x.card);
    Object.assign(x, {
      card: c,
      original: null,
      isFossil: false,
      playedTurn: s.turn,
      status: [],
      cantAttackTurn: 0,
      abilityUsed: false,
    });
    const ribbon = c.abilities?.[0]?.effect.match(/when you play this Pokémon from your hand to evolve[^.]*draw (\d+)/i);
    if (fromHand && ribbon) draw(s.players[s.current], Number(ribbon[1]));
  }
  function search(s, p, f) {
    let c = pick(s, p.deck.filter(f));
    if (c && p.hand.length < 10) {
      p.hand.push(...p.deck.splice(p.deck.indexOf(c), 1));
      return c;
    }
  }
  function redraw(s, p, n) {
    p.deck.push(...p.hand.splice(0));
    shuffle(s, p.deck);
    draw(p, n);
  }
  function randomDrop(s, p, x) {
    if (x.energies.length)
      p.discardEnergy.push(...x.energies.splice(index(s, x.energies), 1));
  }
  function train(s, i, r) {
    let p = s.players[i],
      q = s.players[1 - i],
      a = p.active,
      b = q.active,
      x = at(p, r.target ?? "active"),
      extra = p.hand[r.extraIndex],
      c = p.hand.splice(r.handIndex, 1)[0],
      n = c.name;
    log(s, p.name + " 使用 " + n);
    if (c.trainerType === "Supporter") p.supporterPlayed = true;
    if (c.trainerType === "Tool") {
      x.tool = c;
      if (n === "Steel Apron" && hasType(x.card, "Metal")) x.status = [];
      return;
    }
    if (c.trainerType === "Stadium") {
      if (s.stadium) s.players[s.stadiumOwner].discard.push(s.stadium);
      s.stadium = c;
      s.stadiumOwner = i;
      p.stadiumPlayed = true;
      return;
    }
    p.discard.push(c);
    if (heals[n]) {
      heal(x, heals[n]);
      if (n === "Diantha") drop(p, x, 2, "Psychic");
      if (n === "Mallow") drop(p, x, Infinity);
      if (n === "Pokémon Center Lady") x.status = [];
      if (n === "Big Malasada") x.status.splice(index(s, x.status), 1);
      if (n === "Lucky Ice Pop" && flip(s)) p.hand.push(p.discard.pop());
      return;
    }
    if (searches[n]) {
      search(s, p, searches[n]);
      if (n === "Lisia" || n === "Canari") search(s, p, searches[n]);
      return;
    }
    if (boosts[n]) {
      if (r.mode === "heal") {
        for (let y of slots(p)) if (y.card.evolveFrom === "Eevee") heal(y, 20);
      } else p.buffs.push(n);
      return;
    }
    switch (n) {
      case "Professor's Research":
        draw(p, 2);
        break;
      case "Iono":
        redraw(s, p, p.hand.length);
        redraw(s, q, q.hand.length);
        break;
      case "Red Card":
      case "Mars":
        redraw(s, q, n === "Mars" ? 3 - q.points : 3);
        break;
      case "Copycat":
        redraw(s, p, q.hand.length);
        break;
      case "Serena's Choice": {
        let seen = p.deck.splice(-3);
        if (seen.length) {
          let want = best(seen, (y) =>
            (pokemon(y) && slots(p).some((x) => x.card.name === y.evolveFrom) ? 40 : 0) +
            (basic(y) ? 25 : 0) +
            (y.name === "Rare Candy" ? 30 : 0) +
            (y.trainerType === "Supporter" ? 15 : 5),
          );
          p.hand.push(...seen.splice(seen.indexOf(want), 1));
          p.deck.push(...seen);
          shuffle(s, p.deck);
        }
        break;
      }
      case "Pokémon Communication":
        search(s, p, pokemon);
        p.deck.push(...p.hand.splice(p.hand.indexOf(extra), 1));
        shuffle(s, p.deck);
        break;
      case "May": {
        let returns = p.hand.filter(pokemon),
          drawn = 0;
        while (drawn < 2) {
          let y = search(s, p, pokemon);
          if (!y) break;
          returns.push(y);
          drawn++;
        }
        while (drawn-- > 0)
          p.deck.push(...p.hand.splice(p.hand.indexOf(returns.shift()), 1));
        shuffle(s, p.deck);
        break;
      }
      case "Mythical Slab": {
        let y = p.deck.pop();
        if (y) {
          if (hasType(y, "Psychic")) p.hand.push(y);
          else p.deck.unshift(y);
        }
        break;
      }
      case "Sightseer": {
        for (let y of p.deck.splice(-4))
          (y.stage === "Stage1" ? p.hand : p.deck).push(y);
        shuffle(s, p.deck);
        break;
      }
      case "Arven": {
        let t = flip(s) ? "Item" : "Tool";
        search(s, p, (y) => y.trainerType === t);
        break;
      }
      case "Rare Candy":
        evolve(s, x, p.hand.splice(p.hand.indexOf(extra), 1)[0]);
        break;
      case "Quick-Grow Extract": {
        let y = pick(
          s,
          p.deck.filter(
            (y) => hasType(y, "Grass") && y.evolveFrom === x.card.name,
          ),
        );
        evolve(s, x, p.deck.splice(p.deck.indexOf(y), 1)[0], false);
        break;
      }
      case "Irida":
        for (let y of slots(p)) if (y.energies.includes("Water")) heal(y, 40);
        break;
      case "Blue":
      case "Adaman":
      case "Jasmine":
        p.shield = n;
        break;
      case "Sabrina":
      case "Repel":
        if (q.bench.length > 1 && s.humanPlayers.includes(1 - i)) {
          s.phase = "promote";
          s.promotePlayer = 1 - i;
          s.resume = "main";
          return "pause";
        }
        switchIn(q, preferred(q));
        break;
      case "Cyrus":
      case "Blue's Provocation":
        switchIn(q, r.benchIndex);
        break;
      case "Lyra":
        switchIn(p, r.benchIndex);
        break;
      case "Koga":
      case "Budding Expeditioner":
      case "Ilima":
        remove(p, x, true);
        break;
      case "Leaf":
      case "X Speed":
        p.discount += n === "Leaf" ? 2 : 1;
        break;
      case "Misty":
        while (flip(s)) attach(s, i, x, "Water");
        break;
      case "Brock":
        attach(s, i, x, "Fighting");
        break;
      case "Kiawe":
        attach(s, i, x, "Fire");
        attach(s, i, x, "Fire");
        return "check";
      case "Electric Generator":
        if (flip(s)) attach(s, i, x, "Lightning");
        break;
      case "Volkner":
      case "Flame Patch": {
        let t = n === "Volkner" ? "Lightning" : "Fire";
        for (
          let j = 0;
          j < (n === "Volkner" ? 2 : 1) && p.discardEnergy.includes(t);
          j++
        )
          x.energies.push(
            ...p.discardEnergy.splice(p.discardEnergy.indexOf(t), 1),
          );
        break;
      }
      case "Dawn":
      case "Elemental Switch":
        a.energies.push(
          ...p.bench[r.benchIndex].energies.splice(r.extraIndex, 1),
        );
        break;
      case "Squirt Bottle":
        drop(q, b, 1, "Fire");
        break;
      case "Hitting Hammer": {
        let heads = flip(s);
        if (flip(s) && heads) randomDrop(s, q, b);
        break;
      }
      case "Team Rocket Grunt":
        while (flip(s)) randomDrop(s, q, b);
        break;
      case "Team Star Grunt":
        randomDrop(
          s,
          q,
          pick(
            s,
            slots(q).flatMap((y) =>
              y.card.abilities?.length ? y.energies.map(() => y) : [],
            ),
          ),
        );
        break;
      default:
        log(s, n + " 暂未模拟效果，已弃置");
    }
  }

  // Generated actions carry a slot index, so switching never leaves stale object references.
  function ability(s, i, r) {
    let p = s.players[i],
      q = s.players[1 - i];
    if (r.source === "stadium") {
      p.stadiumUsed = true;
      if (flip(s)) search(s, p, pokemon);
      return;
    }
    let x = at(p, r.source),
      ab = x.card.abilities[0],
      e = ab.effect,
      y = at(p, r.target);
    x.abilityUsed = true;
    log(s, ab.name);
    if (ab.name === "Combust") {
      x.energies.push(...p.discardEnergy.splice(p.discardEnergy.indexOf("Fire"), 1));
      x.damage += 20;
    } else if (ab.name === "Dark Chase") {
      switchIn(q, r.target);
    } else if (ab.name === "Water Shuriken") {
      let z = at(q, r.target);
      if (z === q.active || tool(z) !== "Protective Poncho") z.damage += 20;
    } else if (/may heal/.test(e)) {
      for (let z of /each/.test(e) ? slots(p) : [y])
        if (!/\{W\}/.test(e) || hasType(z.card, "Water"))
          heal(z, +e.match(/heal (\d+)/i)?.[1] || 20);
      if (/discard a random Energy/i.test(e)) randomDrop(s, p, y);
    } else if (/may draw/.test(e)) draw(p, +e.match(/draw (\d+)/)?.[1] || 1);
    else attach(s, i, y || x, types[e.match(/\{(\w)\}/)?.[1]]);
    if (/your turn ends/i.test(e)) return "check";
  }
  function reduction(s, i, x) {
    let p = s.players[i],
      t = tool(x),
      metal = hasType(x.card, "Metal");
    return (
      (p.shield === "Blue"
        ? 10
        : p.shield === "Adaman" && metal
          ? 20
          : p.shield === "Jasmine" &&
              ["Steelix", "Skarmory ex"].includes(x.card.name)
            ? 50
            : 0) +
      (t === "Heavy Helmet" && effectiveRetreat(s, i, x) >= 3
        ? 20
        : t === "Eviolite" && basic(x.card)
          ? 20
          : t === "Steel Apron" && metal
            ? 10
            : t === "Metal Core Barrier" && metal
              ? 50
              : 0)
    );
  }
  // Expected damage for AI scoring must never advance the match PRNG.
  function strike(s, m, estimate = false, defender) {
    let i = s.current,
      p = s.players[i],
      q = s.players[1 - i],
      a = p.active,
      b = defender ?? q.active,
      e = (m.effect || "").replaceAll("’", "'"),
      d = parseInt(m.damage) || 0,
      heads = 0;
    let coin = e.match(/Flip (\d+|a) coin/i),
      type = types[e.match(/\{(\w)\}/)?.[1]] ??
        e.match(/\b(Grass|Fire|Water|Lightning|Psychic|Fighting|Darkness|Metal)\b/)?.[1];
    if (coin) {
      let n = +coin[1] || 1;
      if (/coin for each .*Energy/.test(e))
        n = type ? count(a.energies, type) : a.energies.length;
      if (/coin for each Pokémon/.test(e)) n = slots(p).length;
      if (/until you get tails/.test(e)) {
        if (estimate) heads = 1;
        else while (flip(s)) heads++;
      } else if (estimate) heads = n / 2;
      else while (n-- > 0) heads += Number(flip(s));
      if (/If tails, this attack does nothing/i.test(e)) {
        if (!heads) return { damage: 0, fail: true };
        if (estimate) d /= 2;
      }
    }
    let scale = e.match(/this attack does (\d+) (more )?damage for each (.+?)(?:\.|$)/i),
      plus = e.match(/(\d+) more damage/i);
    if (scale) {
      let text = scale[3],
        n = 0;
      if (/heads/.test(text)) n = heads;
      else if (/both yours/.test(text)) n = p.bench.length + q.bench.length;
      else if (/opponent's Benched/.test(text)) n = q.bench.length;
      else if (/your Benched/.test(text)) {
        let names = text.split("Benched ")[1]?.split(/ and | or /);
        n = p.bench.filter((x) =>
          type
            ? hasType(x.card, type)
            : /Pokémon/.test(text) || names?.includes(x.card.name),
        ).length;
      } else if (/Evolution Pokémon/.test(text))
        n = p.bench.filter((x) => !basic(x.card)).length;
      else if (/Pokémon in your discard pile/.test(text))
        n = p.discard.filter(c => pokemon(c) && (!type || hasType(c, type))).length;
      else if (/Retreat Cost/.test(text))
        n = b.isFossil ? 0 : effectiveRetreat(s, 1 - i, b);
      else if (/Energy you discarded/.test(text)) {
        const allowed = energyTokens(e);
        n = a.energies.filter(t => allowed.includes(t)).length;
        if (coin) n = Math.min(n, heads);
      } else if (/type of Energy/.test(text)) n = new Set(a.energies).size;
      else if (/Pokémon Tool attached/.test(text)) n = slots(p).filter(tool).length;
      else if (/card in your hand/.test(text)) n = p.hand.length;
      else if (/point you have gotten/.test(text)) n = p.points;
      else if (/point your opponent has gotten/.test(text)) n = q.points;
      else if (/Energy/.test(text)) {
        let energies = /all of your opponent/.test(text)
          ? slots(q).flatMap((x) => x.energies)
          : /all of your Pokémon/.test(text) ? slots(p).flatMap(x => x.energies)
          : /opponent/.test(text)
            ? b.energies
            : a.energies;
        n = type ? count(energies, type) : energies.length;
      } else if (/damage/.test(text)) n = Math.floor(a.damage / 10);
      d = (scale[2] ? d : 0) + n * Number(scale[1]);
    } else if (plus) {
      let ok = true;
      if (coin && /both of them are heads/.test(e)) ok = estimate ? 0.25 : heads === 2;
      else if (coin) ok = estimate ? 0.5 : Number(heads > 0);
      else if (/were Knocked Out by damage from an attack/.test(e))
        ok = p.lastKO?.turn === s.turn - 1 && p.lastKO.cards.some(c => !type || hasType(c, type));
      else if (/has any \{.\} Energy attached/.test(e)) ok = a.energies.includes(type);
      else if (/\d+ or more \{.\} Energy in play/.test(e))
        ok = count(slots(p).flatMap(x => x.energies), type) >= Number(e.match(/(\d+) or more/)[1]);
      else if (/same type of Energy attached/.test(e)) ok = a.energies.some(t => b.energies.includes(t));
      else if (/has a Pokémon Tool attached/.test(e)) ok = !!a.tool;
      else if (/Active Pokémon has an Ability/.test(e)) ok = !!b.card.abilities?.length;
      else if (/Active Pokémon is a Basic Pokémon/.test(e)) ok = basic(b.card);
      else if (/Active Pokémon is an Evolution Pokémon/.test(e)) ok = !basic(b.card);
      else if (/If a Stadium is in play/i.test(e)) ok = !!s.stadium;
      else if (/opponent's Active Pokémon is a \{/.test(e))
        ok = energyTokens(e).some(t => hasType(b.card, t));
      else if (/opponent has any \{/.test(e)) ok = slots(q).some(x => hasType(x.card, type));
      else if (/opponent's Active Pokémon is (Poisoned|Burned|Confused|Asleep|Paralyzed)/.test(e))
        ok = b.status.some(t => e.includes("Active Pokémon is " + t));
      else if (/opponent's Active Pokémon is Zangoose/.test(e)) ok = b.card.name === "Zangoose";
      else if (/used Sweets Relay during your last turn/.test(e)) ok = p.relayTurn === s.turn - 2;
      else if (/more Energy attached than/.test(e))
        ok = a.energies.length > b.energies.length;
      else if (/no damage on it/.test(e)) ok = a.damage === 0;
      else if (/more remaining HP/.test(e)) ok = hp(s, 1 - i, b) > hp(s, i, a);
      else if (/extra|more .*Energy|in addition to/i.test(e)) {
        let k = +(e.match(/at least (\d+)/)?.[1] || 1);
        ok = canPayCost(a.energies, [
          ...(m.cost || []),
          ...Array(k).fill(type || "Colorless"),
        ]);
      } else if (/damage on it/.test(e))
        ok = /opponent's Active Pokémon has/.test(e)
          ? b.damage > 0
          : a.damage > 0;
      else if (/on your Bench/.test(e))
        ok = p.bench.some((x) => e.includes(x.card.name));
      else if (/Pokémon ex/.test(e)) ok = ex(b.card);
      else if (/Supporter/.test(e)) ok = p.supporterPlayed;
      d += Number(ok) * Number(plus[1]);
    }
    if (
      /damage this Pokémon has on it|amount of damage on this Pokémon/.test(e)
    )
      d = Math.max(0, d + (/reduced/.test(e) ? -a.damage : a.damage));
    const penalty = e.match(/If this Pokémon has damage on it, this attack does [−-](\d+) damage/);
    if (penalty && a.damage) d = Math.max(0, d - Number(penalty[1]));
    if (!d && /damage to (?:1|each) of your opponent's Pokémon/.test(e))
      d = +e.match(/(\d+) damage/)?.[1] || 0;
    if (d > 0) {
      if (hasType(a.card, b.card.weakness)) d += 20;
      if (tool(a) === "Light Ball" && a.card.name === "Pikachu ex") d += 30;
      if (s.stadium?.name === "Training Area" && a.card.stage === "Stage1")
        d += 10;
      if (s.stadium?.name === "Arena of Antiquity" && hasType(a.card, "Fighting") && ex(b.card))
        d += 20;
      for (const x of slots(p)) {
        if (has(x, "Fighting Coach") && hasType(a.card, "Fighting")) d += 20;
        if (has(x, "Cursed Metal") && (hasType(a.card, "Psychic") || hasType(a.card, "Metal"))) d += 30;
      }
      for (let n of p.buffs) d += bonus(n, a, b);
      d = Math.max(0, d - reduction(s, 1 - i, b));
    }
    return { damage: d, heads };
  }
  function attack(s, r) {
    let i = s.current,
      p = s.players[i],
      q = s.players[1 - i],
      a = p.active,
      b = q.active,
      m = attacks(a)[r.attackIndex],
      e = (m.effect || "").replaceAll("’", "'");
    for (let x of slots(q)) x.hit = false;
    if (a.status.includes("Confused") && !flip(s)) {
      log(s, "混乱，攻击失败");
      return;
    }
    let { damage, heads, fail } = strike(s, m);
    if (fail) return;
    if (m.name === "Sweets Relay") p.relayTurn = s.turn;
    if (/This Pokémon is now Confused/.test(e)) condition(a, "Confused");
    // A per-head Bench hit (Mega Slowbro ex) never replaces the main hit.
    const sideText = e.replace(/(\d+) damage for each heads to each/g,
      (_, amount) => (Number(amount) * heads) + " damage to each");
    let side = sideText.match(
        /(\d+) damage to (1 of |each of )?your opponent's (Benched )?Pokémon/,
      ),
      direct = side && !side[3] && r.targetBench != null;
    let benchDamage = 0;
    if (direct) damage = 0;
    if (side && (direct || side[3] || side[2] === "each of "))
      for (let y of side[2] === "each of " ? q.bench : [q.bench[r.targetBench]])
        if (y && tool(y) !== "Protective Poncho") {
          let n = Math.max(0, +side[1] - reduction(s, 1 - i, y));
          y.damage += n;
          benchDamage += n;
          y.hit = n > 0;
        }
    if (!s.silent) log(s, `${a.card.name} 使用 ${m.name}，造成 ${damage + benchDamage} 点伤害`);
    if (damage) {
      b.damage += damage;
      b.hit = true;
      if (tool(b) === "Rocky Helmet") a.damage += 20;
      if (tool(b) === "Poison Barb") condition(a, "Poisoned");
      if (
        tool(b) === "Dark Pendant" &&
        hasType(b.card, "Darkness") &&
        p.hand.length
      ) {
        p.deck.push(...p.hand.splice(index(s, p.hand), 1));
        shuffle(s, p.deck);
      }
    }
    let self = e.match(/(\d+) damage to itself/),
      restore = e.match(/Heal (\d+) damage from this Pokémon/i),
      discard = e.match(
        /Discard (?:(all|\d+|an?) )?(?:(Grass|Fire|Water|Lightning|Psychic|Fighting|Darkness|Metal) ?)?(?:\{(\w)\} )?Energy (?:from|attached to) this Pokémon/i,
      );
    if (self && (!/If tails/.test(e) || !heads)) a.damage += +self[1];
    if (restore) heal(a, +restore[1]);
    if (/Heal from this Pokémon the same amount/.test(e)) heal(a, damage);
    const multiDiscard = e.match(/Discard (a|all) (\{.\}[^.]*? and (?:a )?\{.\}) Energy from this Pokémon/i);
    const randomDiscard = e.match(/discard (a|\d+) random Energy from this Pokémon/i);
    if (multiDiscard) {
      for (const t of energyTokens(multiDiscard[2])) drop(p, a, multiDiscard[1] === "all" ? Infinity : 1, t);
    } else if (randomDiscard && (!/If tails/.test(e) || !heads)) {
      for (let k = 0; k < (+randomDiscard[1] || 1); k++) randomDrop(s, p, a);
    } else if (discard)
      drop(
        p,
        a,
        /For each heads, discard/.test(e) ? heads : discard[1] === "all" ? Infinity : +discard[1] || 1,
        types[discard[3]] ?? discard[2],
      );
    let trigger =
      (!/If heads/i.test(e) || heads) &&
      heads >= +(e.match(/at least (\d+) of them/)?.[1] || 0);
    if (trigger) {
      for (let t of ["Asleep", "Poisoned", "Confused", "Burned", "Paralyzed"])
        if (e.includes("opponent") && e.includes("is now") && e.includes(t)) condition(b, t);
      if (/discard .*Energy from your opponent/i.test(e)) randomDrop(s, q, b);
    }
    if (trigger && /Defending Pokémon can't attack/i.test(e))
      b.cantAttackTurn = s.turn + 1;
    if (
      (!/If tails/.test(e) || !heads) &&
      /this Pokémon can't (?:use|attack)/i.test(e)
    )
      a.cantAttackTurn = s.turn + 2;
    let ramp = e.match(
      /Take (a|an amount of|\d+) \{(\w)\} Energy from your Energy Zone/i,
    );
    const multiRamp = e.match(/Take (a (?:random Energy from among )?\{.\}[^.]*? and (?:a )?\{.\}) Energy from your Energy Zone/i);
    if (multiRamp && trigger) {
      const pool = energyTokens(multiRamp[1]);
      const targets = e.includes("to this Pokémon") ? [a]
        : p.bench.filter(x => !e.includes("Benched Basic") || basic(x.card));
      if (targets.length) {
        for (const t of e.includes("random Energy") ? [pick(s, pool)] : pool)
          attach(s, i, best(targets, strength), t);
      }
    } else if (ramp && trigger) {
      let n = ramp[1] === "an amount of" ? heads : +ramp[1] || 1,
        t = types[ramp[2]],
        targets = p.bench.filter(
          (x) => !e.includes("Benched {") || hasType(x.card, t),
        );
      if (/attach (?:it|them) to this Pokémon/.test(e)) targets = [a];
      else if (e.includes("to your {")) targets = slots(p).filter(x => hasType(x.card, t));
      else if (e.includes("Benched Basic")) targets = targets.filter(x => basic(x.card));
      if (/Choose 2 of your Benched/.test(e)) n = Math.min(targets.length, 2);
      while (n-- > 0 && targets.length) {
        let y = best(
          targets,
          (x) =>
            x.card.hp -
            x.energies.length * 10 +
            (/Char/.test(x.card.name) ? 100 : 0),
        );
        attach(s, i, y, t);
        if (/Choose 2/.test(e)) targets.splice(targets.indexOf(y), 1);
      }
    }
    if (/^Draw /.test(e)) draw(p, +e.match(/Draw (\d+)/)?.[1] || 1);
  }
  // Only execute internally generated actions. Public callers go through applyAction.
  function perform(s, r) {
    let i = s.promotePlayer ?? s.current,
      p = s.players[i],
      x = at(p, r.target),
      next;
    switch (r.type) {
      case "promote":
        switchIn(p, r.benchIndex);
        if (!s.silent) log(s, `${p.name} 派出 ${p.active.card.name} 上场`);
        s.promotePlayer = null;
        next = s.resume;
        break;
      case "playBasic":
        if (!s.silent) log(s, `${p.name} 派出 ${p.hand[r.handIndex].name} 到备战区`);
        p.bench.push(slot(p.hand.splice(r.handIndex, 1)[0], s.turn));
        break;
      case "evolve":
        if (!s.silent) log(s, `${p.name} 将 ${x.card.name} 进化为 ${p.hand[r.handIndex].name}`);
        evolve(s, x, p.hand.splice(r.handIndex, 1)[0]);
        break;
      case "attachEnergy":
        if (!s.silent) log(s, `${p.name} 为 ${x.card.name} 贴附 1 个${typeZh[p.currentEnergy] ?? p.currentEnergy}能量`);
        attach(s, i, x, p.currentEnergy);
        p.currentEnergy = null;
        break;
      case "playTrainer":
        next = train(s, i, r);
        if (next === "pause") return;
        break;
      case "useAbility":
        next = ability(s, i, r);
        break;
      case "retreat":
        if (!s.silent) log(s, `${p.name} 撤退 ${p.active.card.name}，换上 ${p.bench[r.benchIndex].card.name}`);
        drop(p, p.active, effectiveRetreat(s, i, p.active));
        switchIn(p, r.benchIndex);
        p.retreated = true;
        break;
      case "discardFossil":
        if (!s.silent) log(s, `${p.name} 弃置化石 ${x.card.name}`);
        remove(p, x);
        break;
      case "attack":
        s.mittens = tool(p.active) === "Lucky Mittens";
        attack(s, r);
        return resolve(s, "check", p.active);
      case "endTurn":
        if (!s.silent) log(s, `${p.name} 结束回合`);
        next = "check";
        break;
    }
    resolve(s, next);
  }
  function applyAction(s, r) {
    if (!r) return false;
    const keys = Object.keys(r);
    let legal = getLegalActions(s).find((a) =>
      Object.keys(a).length === keys.length && keys.every((k) => Object.hasOwn(a, k) && a[k] === r[k]),
    );
    if (!legal) return false;
    perform(s, legal);
    return true;
  }

  function chooseAiAction(s, i = s.promotePlayer ?? s.current) {
    let p = s.players[i],
      q = s.players[1 - i],
      a = p.active,
      b = q.active,
      actions = getLegalActions(s, i);
    if (!actions.length) return null;
    if (s.phase === "promote") return actions[preferred(p)];
    let damage = 0,
      canAttack = false;
    for (let r of actions)
      if (r.type === "attack") {
        canAttack = true;
        damage = Math.max(
          damage,
          strike(s, attacks(a)[r.attackIndex], true).damage,
        );
      }
    let need = hp(s, 1 - i, b),
      swap = p.bench[preferred(p)],
      wantSwap =
        swap &&
        ((!canAttack && strength(swap) > strength(a) + 10) ||
          (hp(s, i, a) <= 30 && damage < need) ||
          a.isFossil ||
          (strength(swap) >
            Math.max(strength(a), damage + hp(s, i, a) / 3) + 55 &&
            damage < need));
    return best(actions, (r) => {
      let x = at(p, r.target),
        c = p.hand[r.handIndex],
        n = c?.name;
      switch (r.type) {
        case "endTurn":
          return 0;
        case "playBasic":
          return fossil(c)
            ? p.hand.some((y) => y.evolveFrom === n)
              ? 120
              : -1
            : 160;
        case "evolve":
          return 147;
        case "useAbility": {
          if (r.source === "stadium") return 155;
          let y = at(p, r.source);
          if (has(y, "Combust"))
            return canPayCost(y.energies, y.card.attacks[0].cost) ? -1 : 98;
          if (has(y, "Dark Chase")) {
            const foe = at(q, r.target);
            const lethal = canAttack && strike(s, attacks(a)[0], true, foe).damage >= hp(s, 1 - i, foe);
            if (lethal && (damage < need || (ex(foe.card) && !ex(b.card)))) return ex(foe.card) ? 182 : 180;
            return damage < need && strength(b) > strength(foe) + 20 ? 82 : -1;
          }
          if (has(y, "Broken-Space Bellow"))
            return canAttack || y.energies.length >= 4 ? -1 : 5;
          if (has(y, "Water Shuriken"))
            return hp(s, 1 - i, at(q, r.target)) <= 20
              ? 190
              : r.target === "active"
                ? 145
                : 125;
          return 144;
        }
        case "attachEnergy": {
          let costs = attacks(x).map((m) => m.cost?.length || 0),
            full = x.energies.length >= Math.max(1, ...costs);
          return (
            100 +
            (x === a && !full ? 20 : 0) +
            (has(x, "Nightmare Aura") ? 15 : 0) +
            (ex(x.card) ? 6 : 0) -
            (full ? 20 : 0) +
            (hasType(x.card, p.currentEnergy) ? 5 : 0) +
            (x.isFossil ? -50 : 0)
          );
        }
        case "retreat":
          return wantSwap && swap === p.bench[r.benchIndex] ? 85 : -1;
        case "discardFossil":
          return a === x && swap ? 80 : -1;
        case "attack": {
          let m = attacks(a)[r.attackIndex],
            d = strike(s, m, true).damage;
          let ramp =
            p.bench.length &&
            ["Inferno Dance", "Oceanic Gift", "Metallic Turbo"].includes(
              m.name,
            );
          return (
            10 +
            Math.min(30, d / 5) +
            (d >= need ? 25 : 0) +
            (ramp && swap.energies.length < 4 ? 15 : 0) +
            (r.targetBench != null && hp(s, 1 - i, q.bench[r.targetBench]) <= 20
              ? 5
              : 0)
          );
        }
        case "playTrainer":
          if (c.trainerType === "Tool")
            return 104 + (x === a ? 12 : 0) + (ex(x.card) ? 3 : 0);
          if (c.trainerType === "Stadium") return 130;
          if (heals[n])
            return 100 + (x === a ? 15 : 0) + Math.min(x.damage, heals[n]) / 10;
          if (
            searches[n] ||
            ["Mythical Slab", "Sightseer", "Arven"].includes(n)
          )
            return p.deck.length ? 170 : -1;
          if (boosts[n]) {
            let more = bonus(n, a, b);
            return r.mode === "heal"
              ? 90
              : more && damage && damage < need
                ? damage + more >= need
                  ? 185
                  : 75
                : -1;
          }
          switch (n) {
            case "Professor's Research":
              return p.deck.length ? 158 : -1;
            case "Serena's Choice":
              return p.deck.length ? 155 : -1;
            case "Rare Candy":
            case "Quick-Grow Extract":
              return 165;
            case "Copycat":
              return q.hand.length > p.hand.length ? 151 : -1;
            case "Mars":
            case "Red Card":
              return q.hand.length > 3 ? 115 : -1;
            case "Cyrus":
            case "Blue's Provocation":
              return hp(s, 1 - i, q.bench[r.benchIndex]) <= damage &&
                need > damage
                ? 175
                : -1;
            case "Sabrina":
            case "Repel":
              return damage < need &&
                strength(b) > strength(q.bench[preferred(q)]) + 20
                ? 80
                : -1;
            case "Leaf":
            case "X Speed":
            case "Lyra":
              return wantSwap &&
                !p.retreated &&
                (n === "Lyra"
                  ? p.bench[r.benchIndex] === swap
                  : effectiveRetreat(s, i, a) > 0)
                ? 95
                : -1;
            case "Misty":
            case "Brock":
            case "Volkner":
            case "Electric Generator":
            case "Flame Patch":
              return x === a ? 135 : 120;
            case "Irida":
            case "Blue":
            case "Adaman":
            case "Jasmine":
            case "Team Rocket Grunt":
            case "Squirt Bottle":
            case "Team Star Grunt":
            case "Hitting Hammer":
              return 72;
            case "Dawn":
            case "Elemental Switch":
              return !canAttack && s.turn > 1 ? 78 : -1;
            case "Kiawe":
              return canAttack ? -1 : 4;
            default:
              return -1;
          }
      }
      return -1;
    });
  }
  function playAiTurn(s) {
    let turn = s.turn;
    for (let j = 0; j < 100 && s.turn === turn && s.phase !== "ended"; j++) {
      let i = s.promotePlayer ?? s.current;
      if (s.phase === "setup") {
        for (let k = 0; k < 2; k++)
          if (!s.humanPlayers.includes(k)) autoSetupPlayer(s, k);
        break;
      }
      if (s.humanPlayers.includes(i)) break;
      let r = chooseAiAction(s, i);
      if (!r) break;
      perform(s, r);
    }
    return s;
  }
  function simulateMatchup(a, b, { games = 30, seed = 1 } = {}) {
    if (!Number.isInteger(games) || games < 1)
      throw RangeError("games must be a positive integer");
    let winsA = 0,
      winsB = 0,
      first = 0,
      turns = 0,
      pointsA = 0,
      pointsB = 0;
    for (let j = 0; j < games; j++) {
      let k = j % 2,
        s = createGame(k ? b : a, k ? a : b, {
          seed: seed + j,
          silent: true,
          autoSetup: true,
        });
      while (s.phase !== "ended") playAiTurn(s);
      if (s.winner === k) {
        winsA++;
        if (!k) first++;
      } else if (s.winner === 1 - k) winsB++;
      turns += s.turn;
      pointsA += s.players[k].points;
      pointsB += s.players[1 - k].points;
    }
    return {
      games,
      winsA,
      winsB,
      draws: games - winsA - winsB,
      winRateA: winsA / games,
      avgTurns: turns / games,
      avgPointsA: pointsA / games,
      avgPointsB: pointsB / games,
      firstWinRateA: first / (Math.ceil(games / 2) || 1),
      secondWinRateA: (winsA - first) / (Math.floor(games / 2) || 1),
    };
  }
  const Battle = {
    createGame,
    setupPlace,
    finishSetup,
    autoSetupPlayer,
    getLegalActions,
    applyAction,
    chooseAiAction,
    playAiTurn,
    simulateMatchup,
    canPayCost,
    effectiveRetreat,
    effectiveMaxHp,
    attacks,
  };
  if (typeof module !== "undefined") module.exports = Battle;
  if (typeof window !== "undefined") window.Battle = Battle;
})();
