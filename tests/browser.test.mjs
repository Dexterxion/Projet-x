import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";

const root = new URL("../", import.meta.url);
const routes = new Map([
  ["/", "index.html"],
  ["/index.html", "index.html"],
  ["/assets/css/style.css", "assets/css/style.css"],
  ["/src/vfx-engine.js", "src/vfx-engine.js"],
  ["/src/audio-engine.js", "src/audio-engine.js"],
  ["/src/game.js", "src/game.js"],
  ["/src/combat-extension.js", "src/combat-extension.js"],
  ["/src/campaign.js", "src/campaign.js"],
  ["/src/admin.js", "src/admin.js"],
  ["/manifest.webmanifest", "manifest.webmanifest"],
  ["/assets/icons/codex.svg", "assets/icons/codex.svg"],
  ["/service-worker.js", "service-worker.js"],
]);
const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".svg": "image/svg+xml",
};

let server;
let browser;
let baseUrl;

before(async () => {
  server = createServer(async (request, response) => {
    const pathname = new URL(request.url ?? "/", "http://127.0.0.1").pathname;
    const relativePath = routes.get(pathname);
    if (!relativePath) {
      response.writeHead(404).end("Not found");
      return;
    }

    try {
      const body = await readFile(new URL(relativePath, root));
      const extension = relativePath.slice(relativePath.lastIndexOf("."));
      response.writeHead(200, {
        "content-type": contentTypes[extension] ?? "application/octet-stream",
        "cache-control": "no-store",
        "x-content-type-options": "nosniff",
      });
      response.end(body);
    } catch {
      response.writeHead(500).end("Unable to read test asset");
    }
  });

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  baseUrl = `http://127.0.0.1:${address.port}`;
  browser = await chromium.launch({ headless: true });
});

after(async () => {
  await browser?.close();
  if (server?.listening) {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
});

async function openGame() {
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  page.addInitScript(() => {
    // Rend les jets aléatoires reproductibles pour les tests de gameplay.
    Math.random = () => 0.99;
  });
  await page.goto(baseUrl, { waitUntil: "load" });
  try {
    await page.locator('#campaignContent [data-primary="Ombre"]').waitFor({ timeout: 8000 });
  } catch (error) {
    const debug = await page.evaluate(() => ({
      campaignPanel: !!document.querySelector("#campaignContent"),
      campaignText: document.querySelector("#campaignContent")?.innerText?.slice(0, 400),
      scripts: [...document.scripts].map(script => script.src).filter(Boolean),
      campaignResource: performance.getEntriesByType("resource").filter(entry => entry.name.includes("campaign.js")).map(entry => entry.name)
    }));
    throw new Error("Initialisation de la campagne impossible. " + JSON.stringify({ debug, pageErrors }), { cause: error });
  }
  await page.locator('#campaignContent [data-primary="Ombre"]').click();
  await page.locator('[data-view="library"]').click();
  await page.locator("#library.active #spellList [data-spell]").first().waitFor();
  return { page, pageErrors };
}

// Les tests qui changent l'état doivent écrire leur fixture au démarrage du
// document suivant : beforeunload sauvegarde sinon l'ancien état en mémoire.
async function reloadWithSeededSave(page, changes, seedName) {
  const currentSave = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
  const seededSave = { ...currentSave, ...changes };
  if (changes.campaign) {
    seededSave.campaign = {
      ...currentSave.campaign,
      ...changes.campaign,
      resonance: { ...currentSave.campaign?.resonance, ...changes.campaign.resonance },
      progress: { ...currentSave.campaign?.progress, ...changes.campaign.progress },
      choices: { ...currentSave.campaign?.choices, ...changes.campaign.choices }
    };
  }
  await page.addInitScript(data => {
    const seedKey = "__codexPhase4_" + data.seedName;
    if (sessionStorage.getItem(seedKey) !== "1") {
      localStorage.setItem("forbiddenCodexSave", JSON.stringify(data.save));
      sessionStorage.setItem(seedKey, "1");
    }
  }, { save: seededSave, seedName });
  await page.reload({ waitUntil: "load" });
  await page.locator('[data-view="library"]').click();
  await page.locator("#library.active #spellList [data-spell]").first().waitFor();
}

test("le jeu démarre et affiche sa bibliothèque de sorts", async () => {
  const { page, pageErrors } = await openGame();
  try {
    assert.match(await page.title(), /Codex des Sorts Interdits/);
    assert.equal(await page.locator("#level").innerText(), "1");
    assert.ok(await page.locator("#spellList [data-spell]").count() >= 2);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("un sort peut être lancé et la progression est sauvegardée puis restaurée", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await page.locator('#spellList [data-spell="eclipse"]').click();
    await page.locator("#castBtn").click();
    assert.equal(await page.locator("#manaText").innerText(), "75 / 100");

    await page.locator("#mageName").fill("Mage de test");
    await page.locator("#saveBtn").click();
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.equal(saved.name, "Mage de test");
    assert.equal(saved.mana, 75);

    await page.reload({ waitUntil: "load" });
    assert.equal(await page.locator("#mageName").inputValue(), "Mage de test");
    assert.equal(await page.locator("#manaText").innerText(), "75 / 100");
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("une expédition démarre, un tour se joue et le combat survit à une sauvegarde", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await page.locator('[data-view="combat"]').click();
    await page.locator("#startBattle").click();
    await page.locator('[data-node="combat"]').first().click();
    assert.equal(await page.locator("#combatDeck [data-card]").count(), 5);

    await page.locator("#combatDeck [data-card]").first().click();
    await page.locator("#saveBtn").click();
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.ok(saved.battle);
    assert.ok(saved.run?.active);

    await page.reload({ waitUntil: "load" });
    await page.locator('[data-view="combat"]').click();
    const combatDebug = await page.evaluate(() => ({
      combatClass: document.querySelector("#combatPanel").className,
      mapClass: document.querySelector("#mapPanel").className,
      enemy: document.querySelector("#enemyName").textContent,
      storedBattle: JSON.parse(localStorage.getItem("forbiddenCodexSave"))?.battle ?? null
    }));
    assert.equal(await page.locator("#combatPanel").isVisible(), true, JSON.stringify(combatDebug));
    assert.ok((await page.locator("#enemyName").innerText()).length > 0);
    await page.locator("#endTurn").click();
    assert.match(await page.locator("#turnLabel").innerText(), /Tour 2/);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("une sauvegarde hostile est bornée et son contenu textuel ne devient pas du HTML", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await page.addInitScript(() => {
      const hostileName = '<img src=x onerror="window.__xss=true">';
      localStorage.setItem("forbiddenCodexSave", JSON.stringify({
        name: hostileName,
        level: 999999,
        maxHp: 100,
        hp: 999999,
        mana: 999999,
        maxMana: 100,
        known: ["eclipse", "prison"],
        custom: [],
        logs: [],
        cooldowns: {},
        deck: [],
        relics: [],
        run: { active: true, floor: 0, route: [] },
        battle: {
          enemy: { name: "Gardien de test", kind: "wolf", hp: 30, maxHp: 48, atk: 8, xp: 20, gold: 10 },
          turn: 1,
          over: false,
          won: false,
          block: 0,
          energy: 3,
          maxEnergy: 3,
          weak: 0,
          hand: [{
            id: "hostile",
            uid: "hostile_card",
            name: hostileName,
            type: "attack",
            cost: 0,
            desc: "<svg onload=alert(1)>",
            icon: "✦",
            damage: 1
          }],
          draw: [],
          discard: []
        }
      }));
    });

    await page.reload({ waitUntil: "load" });
    assert.equal(await page.locator("#level").innerText(), "100");
    assert.equal(await page.locator("#hpText").innerText(), "100 / 100");
    assert.equal(await page.locator("#combatDeck img").count(), 0);
    assert.equal(await page.locator("#combatDeck svg").count(), 0);
    assert.ok((await page.locator("#combatDeck").innerText()).includes("<img src=x"));
    assert.equal(await page.evaluate(() => window.__xss === true), false);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("le manifeste PWA définit une application installable", async () => {
  const { page, pageErrors } = await openGame();
  try {
    const response = await page.request.get(baseUrl + "/manifest.webmanifest");
    assert.equal(response.ok(), true);
    const manifest = await response.json();
    assert.equal(manifest.name, "Codex des Sorts Interdits");
    assert.equal(manifest.start_url, "./");
    assert.ok(manifest.icons.some(icon => icon.src === "assets/icons/codex.svg"));
    assert.ok(await page.locator('link[rel="manifest"]').count());
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("une sauvegarde JSON valide peut remplacer la partie après confirmation", async () => {
  const { page, pageErrors } = await openGame();
  try {
    page.on("dialog", dialog => dialog.accept());
    const backup = {
      saveVersion: 2,
      name: "Mage importé",
      level: 4,
      xp: 23,
      mana: 80,
      maxMana: 145,
      hp: 101,
      maxHp: 130,
      gold: 450,
      casts: 12,
      pactsDone: 1,
      known: ["eclipse", "prison", "not-a-spell"],
      custom: [],
      cooldowns: {},
      logs: ["Sauvegarde importée."],
      battle: null,
      run: null,
      deck: [],
      relics: []
    };

    await page.locator("#importFile").setInputFiles({
      name: "codex-backup.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(backup))
    });
    await page.waitForFunction(() => document.querySelector("#mageName")?.value === "Mage importé");

    assert.equal(await page.locator("#mageName").inputValue(), "Mage importé");
    assert.equal(await page.locator("#level").innerText(), "4");
    assert.equal(await page.locator("#gold").innerText(), "450");
    assert.equal(await page.locator("#manaText").innerText(), "80 / 145");
    assert.equal(await page.locator("#hpText").innerText(), "101 / 130");
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.deepEqual(stored.known, ["eclipse", "prison"]);
    assert.equal(stored.name, "Mage importé");
    assert.equal(await page.evaluate(() => document.activeElement?.id), "modalOk");
    await page.keyboard.press("Escape");
    assert.equal(await page.locator("#modal").getAttribute("class"), "modal");
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("un JSON invalide est refusé sans remplacer la progression courante", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await page.locator("#mageName").fill("Partie à conserver");
    await page.locator("#mageName").press("Tab");
    const before = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    await page.locator("#importFile").setInputFiles({
      name: "not-a-save.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify({ hello: "world" }))
    });
    await page.waitForFunction(() => document.querySelector("#modalTitle")?.textContent === "Import impossible");
    const after = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.equal(after.name, before.name);
    assert.equal(await page.locator("#modalTitle").innerText(), "Import impossible");
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("la préférence sonore survit au rechargement", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await page.locator("#soundBtn").click();
    assert.equal(await page.locator("#soundBtn").getAttribute("aria-pressed"), "true");
    await page.reload({ waitUntil: "load" });
    assert.equal(await page.locator("#soundBtn").getAttribute("aria-pressed"), "true");
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("le filtre de bibliothèque reste sélectionné après rechargement", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await page.locator('#filters [data-filter="Ombre"]').click();
    assert.equal(await page.locator('#filters [data-filter="Ombre"]').getAttribute("class"), "small active");
    await page.reload({ waitUntil: "load" });
    assert.equal(await page.locator('#filters [data-filter="Ombre"]').getAttribute("class"), "small active");
    const schools = await page.locator("#spellList .card").evaluateAll(cards =>
      cards.map(card => card.dataset.school)
    );
    assert.ok(schools.length > 0);
    assert.ok(schools.every(school => school === "Ombre"));
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("une carte de garde réduit correctement les dégâts ennemis", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await page.addInitScript(() => {
      const card = {
        id: "defend",
        uid: "defend_test",
        name: "Garde gravée",
        type: "skill",
        cost: 1,
        desc: "Gagne 5 blocage.",
        icon: "🛡️",
        block: 5
      };
      localStorage.setItem("forbiddenCodexSave", JSON.stringify({
        name: "Mage tactique",
        level: 1,
        xp: 0,
        mana: 100,
        maxMana: 100,
        hp: 100,
        maxHp: 100,
        gold: 0,
        known: ["eclipse", "prison"],
        custom: [],
        cooldowns: {},
        logs: [],
        deck: [card],
        relics: [],
        potions: 0,
        wins: 0,
        run: { active: true, floor: 0, route: [] },
        battle: {
          enemy: { name: "Cible d'entraînement", kind: "wolf", hp: 48, maxHp: 48, atk: 10, xp: 0, gold: 0 },
          turn: 1,
          over: false,
          won: false,
          block: 0,
          energy: 3,
          maxEnergy: 3,
          weak: 0,
          hand: [card],
          draw: [],
          discard: []
        }
      }));
    });
    await page.reload({ waitUntil: "load" });
    await page.locator('[data-view="combat"]').click();
    const guardDebug = await page.evaluate(() => ({
      combatPanel: document.querySelector("#combatPanel")?.className,
      combatView: document.querySelector("#combat")?.className,
      cards: [...document.querySelectorAll("#combatDeck [data-card]")].map(el => el.dataset.card),
      save: JSON.parse(localStorage.getItem("forbiddenCodexSave"))?.battle
    }));
    assert.equal(await page.locator("#combatPanel").isVisible(), true, JSON.stringify(guardDebug));
    assert.equal(await page.locator('#combatDeck [data-card="defend_test"]').count(), 1, JSON.stringify(guardDebug));
    await page.locator('#combatDeck [data-card="defend_test"]').click();
    assert.equal(await page.locator("#blockValue").innerText(), "5");
    await page.locator("#endTurn").click();
    assert.equal(await page.locator("#combatPlayerHpText").innerText(), "95 / 100 PV");
    assert.match(await page.locator("#turnLabel").innerText(), /Tour 2/);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("une potion restaure 25 PV et ne peut pas être utilisée deux fois", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await page.addInitScript(() => {
      localStorage.setItem("forbiddenCodexSave", JSON.stringify({
        name: "Mage blessé",
        level: 1,
        xp: 0,
        mana: 100,
        maxMana: 100,
        hp: 40,
        maxHp: 100,
        gold: 0,
        known: ["eclipse", "prison"],
        custom: [],
        cooldowns: {},
        logs: [],
        deck: [],
        relics: [],
        potions: 1,
        wins: 0,
        run: { active: true, floor: 0, route: [] },
        battle: {
          enemy: { name: "Cible d'entraînement", kind: "wolf", hp: 48, maxHp: 48, atk: 1, xp: 0, gold: 0 },
          turn: 1,
          over: false,
          won: false,
          block: 0,
          energy: 3,
          maxEnergy: 3,
          weak: 0,
          hand: [],
          draw: [],
          discard: []
        }
      }));
    });
    await page.reload({ waitUntil: "load" });
    await page.locator('[data-view="combat"]').click();
    const potionDebug = await page.evaluate(() => ({
      combatPanel: document.querySelector("#combatPanel")?.className,
      combatView: document.querySelector("#combat")?.className,
      hp: document.querySelector("#combatPlayerHpText")?.textContent,
      potions: document.querySelector("#potions")?.textContent,
      save: JSON.parse(localStorage.getItem("forbiddenCodexSave"))?.battle
    }));
    assert.equal(await page.locator("#combatPanel").isVisible(), true, JSON.stringify(potionDebug));
    await page.locator("#potion").click();
    assert.equal(await page.locator("#combatPlayerHpText").innerText(), "65 / 100 PV");
    assert.equal(await page.locator("#potions").innerText(), "0");
    assert.equal(await page.locator("#potion").isDisabled(), true);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});


async function installCombatSave(page, { card = null, enemy = {}, turn = 1, weak = 0, relics = [], run = { active: true, floor: 0, route: [], pending: "combat" }, gold = 0, level = 1, hp = 100, battleOverride = undefined } = {}) {
  const starterCard = card === undefined ? {
    id: "strike",
    uid: "phase1_card",
    name: "Frappe runique",
    type: "attack",
    cost: 1,
    desc: "Inflige 6 dégâts.",
    icon: "⚔️",
    damage: 6
  } : card;
  const battleEnemy = {
    name: "Cible de l'audit",
    kind: "wolf",
    hp: 48,
    maxHp: 48,
    atk: 8,
    xp: 0,
    gold: 0,
    ...enemy
  };
  const save = {
    name: "Mage audit",
    level,
    xp: 0,
    mana: 100,
    maxMana: 100,
    hp,
    maxHp: 100,
    gold,
    casts: 0,
    pactsDone: 0,
    known: ["eclipse", "prison"],
    custom: [],
    cooldowns: {},
    logs: [],
    potions: 2,
    wins: 0,
    run,
    deck: starterCard ? [starterCard] : [],
    relics,
    battle: battleOverride === undefined ? {
      enemy: battleEnemy,
      turn,
      over: false,
      won: false,
      block: 0,
      energy: 3,
      maxEnergy: 3,
      weak,
      poison: 0,
      burn: 0,
      hand: starterCard ? [starterCard] : [],
      draw: [],
      discard: []
    } : battleOverride,
    saveVersion: 2
  };
  await page.addInitScript(data => {
    const seedKey = "__codexPhase1SaveSeeded";
    if (sessionStorage.getItem(seedKey) !== "1") {
      localStorage.setItem("forbiddenCodexSave", JSON.stringify(data));
      sessionStorage.setItem(seedKey, "1");
    }
  }, save);
  await page.reload({ waitUntil: "load" });
  await page.locator("#combatPanel").waitFor({ state: "attached" });
}

test("la relique offensive n'ajoute pas de dégâts aux cartes défensives", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await installCombatSave(page, {
      card: {
        id: "defend",
        uid: "defend_with_fang",
        name: "Garde gravée",
        type: "skill",
        cost: 1,
        desc: "Gagne 5 blocage.",
        icon: "🛡️",
        block: 5
      },
      relics: [{ id: "fang" }]
    });
    await page.locator('[data-view="combat"]').click();
    await page.locator('#combatDeck [data-card="defend_with_fang"]').click();
    assert.equal(await page.locator("#blockValue").innerText(), "5");
    assert.match(await page.locator("#combatEnemyHpText").innerText(), /^48 \/ 48/);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("la relique offensive augmente bien les dégâts des attaques", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await installCombatSave(page, {
      card: {
        id: "strike",
        uid: "strike_with_fang",
        name: "Frappe runique",
        type: "attack",
        cost: 1,
        desc: "Inflige 6 dégâts.",
        icon: "⚔️",
        damage: 6
      },
      relics: [{ id: "fang" }]
    });
    await page.locator('[data-view="combat"]').click();
    await page.locator('#combatDeck [data-card="strike_with_fang"]').click();
    assert.match(await page.locator("#combatEnemyHpText").innerText(), /^40 \/ 48/);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("un type d'ennemi importé ne peut pas injecter d'attribut HTML", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await installCombatSave(page, {
      card: null,
      enemy: { kind: 'wolf" onmouseover="window.__phase1Xss=true' }
    });
    await page.locator('[data-view="combat"]').click();
    const sprite = page.locator("#enemySprite [data-creature]");
    assert.equal(await sprite.getAttribute("data-creature"), "skull");
    assert.equal(await sprite.getAttribute("onmouseover"), null);
    assert.equal(await page.evaluate(() => window.__phase1Xss === true), false);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("l'intention affichée correspond aux dégâts réels d'une attaque renforcée", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await installCombatSave(page, {
      card: null,
      enemy: { kind: "dragon", atk: 10 },
      turn: 2,
      weak: 1
    });
    await page.locator('[data-view="combat"]').click();
    assert.equal(await page.locator("#enemyIntent").innerText(), "Attaque renforcée : 13 dégâts");
    await page.locator("#endTurn").click();
    assert.equal(await page.locator("#combatPlayerHpText").innerText(), "87 / 100 PV");
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("une double activation de la récompense ne fait avancer qu'un seul étage", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await installCombatSave(page, {
      card: {
        id: "strike",
        uid: "finish_target",
        name: "Frappe runique",
        type: "attack",
        cost: 1,
        desc: "Inflige 6 dégâts.",
        icon: "⚔️",
        damage: 6
      },
      enemy: { hp: 1, maxHp: 48 }
    });
    await page.locator('[data-view="combat"]').click();
    await page.locator('#combatDeck [data-card="finish_target"]').click();
    assert.equal(await page.locator("#continueRun").isVisible(), true);
    await page.evaluate(() => {
      const button = document.querySelector("#continueRun");
      button.click();
      button.click();
    });
    assert.equal(await page.locator("#runMap .map-node.current small").first().innerText(), "Étage 2");
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});


test("la récompense d'une victoire est restaurée après rechargement sans rejouer le combat", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await installCombatSave(page, {
      card: {
        id: "strike",
        uid: "finish_before_reload",
        name: "Frappe runique",
        type: "attack",
        cost: 1,
        desc: "Inflige 6 dégâts.",
        icon: "⚔️",
        damage: 6
      },
      enemy: { hp: 1, maxHp: 48 }
    });
    await page.locator('[data-view="combat"]').click();
    await page.locator('#combatDeck [data-card="finish_before_reload"]').click();
    const winsBeforeReload = await page.locator("#wins").innerText();
    const goldBeforeReload = await page.locator("#gold").innerText();
    assert.equal(await page.locator("#continueRun").isVisible(), true);

    await page.reload({ waitUntil: "load" });
    await page.locator('[data-view="combat"]').click();
    const rewardDebug = await page.evaluate(() => ({
      run: JSON.parse(localStorage.getItem("forbiddenCodexSave"))?.run,
      battle: JSON.parse(localStorage.getItem("forbiddenCodexSave"))?.battle,
      panelClass: document.querySelector("#rewardPanel")?.className,
      panelHtml: document.querySelector("#rewardPanel")?.innerHTML
    }));
    assert.equal(await page.locator("#continueRun").isVisible(), true, JSON.stringify(rewardDebug));
    assert.equal(await page.locator("#wins").innerText(), winsBeforeReload);
    assert.equal(await page.locator("#gold").innerText(), goldBeforeReload);
    await page.locator("#continueRun").click();
    assert.equal(await page.locator("#runMap .map-node.current small").first().innerText(), "Étage 2");
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("une récompense de trésor en attente n'est pas créditée deux fois après rechargement", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await installCombatSave(page, {
      card: null,
      battleOverride: null,
      gold: 37,
      run: {
        active: true,
        floor: 3,
        route: ["combat", "combat", "combat", "treasure"],
        pending: "treasure",
        rewardClaimed: false,
        relicRewardClaimed: false
      },
      relics: [{ id: "fang" }, { id: "heart" }, { id: "battery" }, { id: "purse" }]
    });
    await page.locator('[data-view="combat"]').click();
    const treasureDebug = await page.evaluate(() => ({
      run: JSON.parse(localStorage.getItem("forbiddenCodexSave"))?.run,
      battle: JSON.parse(localStorage.getItem("forbiddenCodexSave"))?.battle,
      panelClass: document.querySelector("#rewardPanel")?.className,
      panelHtml: document.querySelector("#rewardPanel")?.innerHTML
    }));
    assert.equal(await page.locator("#continueRun").isVisible(), true, JSON.stringify(treasureDebug));
    await page.reload({ waitUntil: "load" });
    await page.locator('[data-view="combat"]').click();
    assert.equal(await page.locator("#gold").innerText(), "57");
    assert.equal(await page.locator("#runMap .map-node.current small").first().innerText(), "Étage 5");
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});


test("la concentration coûte une énergie et ne génère plus d'énergie", async () => {
  const { page, pageErrors } = await openGame();
  try {
    const focus = { id: "focus", uid: "focus_balance", name: "Concentration absolue", type: "skill", cost: 1, desc: "Pioche 1 carte.", icon: "🔮", draw: 1 };
    const next = { id: "strike", uid: "focus_drawn", name: "Frappe runique", type: "attack", cost: 1, desc: "Inflige 6 dégâts.", icon: "⚔️", damage: 6 };
    await installCombatSave(page, {
      card: focus,
      battleOverride: {
        enemy: { name: "Cible d'équilibrage", kind: "wolf", hp: 48, maxHp: 48, atk: 8, xp: 0, gold: 0 },
        turn: 1, over: false, won: false, block: 0, energy: 3, maxEnergy: 3, weak: 0, poison: 0, burn: 0,
        hand: [focus], draw: [next], discard: []
      }
    });
    await page.locator('[data-view="combat"]').click();
    await page.locator('#combatDeck [data-card="focus_balance"]').click();
    assert.equal(await page.locator("#energyLarge").innerText(), "2 / 3");
    assert.equal(await page.locator('#combatDeck [data-card="focus_drawn"]').count(), 1);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("l'offrande vitale échange 6 PV contre une seule énergie et une pioche", async () => {
  const { page, pageErrors } = await openGame();
  try {
    const sacrifice = { id: "sacrifice", uid: "sacrifice_balance", name: "Offrande vitale", type: "power", cost: 0, desc: "Perd 6 PV, gagne 1 énergie et pioche 1 carte.", icon: "🩸", self: 6, energy: 1, draw: 1 };
    const next = { id: "strike", uid: "sacrifice_drawn", name: "Frappe runique", type: "attack", cost: 1, desc: "Inflige 6 dégâts.", icon: "⚔️", damage: 6 };
    await installCombatSave(page, {
      card: sacrifice,
      battleOverride: {
        enemy: { name: "Cible d'équilibrage", kind: "wolf", hp: 48, maxHp: 48, atk: 8, xp: 0, gold: 0 },
        turn: 1, over: false, won: false, block: 0, energy: 3, maxEnergy: 3, weak: 0, poison: 0, burn: 0,
        hand: [sacrifice], draw: [next], discard: []
      }
    });
    await page.locator('[data-view="combat"]').click();
    await page.locator('#combatDeck [data-card="sacrifice_balance"]').click();
    assert.equal(await page.locator("#energyLarge").innerText(), "4 / 3");
    assert.equal(await page.locator("#combatPlayerHpText").innerText(), "94 / 100 PV");
    assert.equal(await page.locator('#combatDeck [data-card="sacrifice_drawn"]').count(), 1);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("les soins des sorts dépendent de leur coût et de leur rang", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await page.addInitScript(() => {
      localStorage.setItem("forbiddenCodexSave", JSON.stringify({
        name: "Mage de test", level: 3, xp: 0, mana: 200, maxMana: 200, hp: 10, maxHp: 100,
        gold: 0, known: ["eclipse", "prison", "soulmend", "worldseed", "rebirth"], custom: [],
        campaign: { primary: "Âme", secondary: "Création", stage: 2, resonance: { Ombre: 0, Temps: 0, "Âme": 60, Réalité: 0, Création: 60 }, progress: {}, choices: {}, echoes: [], awakened: false },
        cooldowns: {}, logs: [], deck: [], relics: [], potions: 2, wins: 0, run: null, battle: null, saveVersion: 3
      }));
    });
    await page.reload({ waitUntil: "load" });
    await page.locator('[data-view="library"]').click();
    await page.locator('[data-spell="soulmend"]').click();
    await page.locator("#castBtn").click();
    assert.equal(await page.locator("#hpText").innerText(), "28 / 100");
    await page.locator('[data-spell="worldseed"]').click();
    await page.locator("#castBtn").click();
    assert.equal(await page.locator("#hpText").innerText(), "58 / 100");
    await page.locator('[data-spell="rebirth"]').click();
    await page.locator("#castBtn").click();
    assert.equal(await page.locator("#hpText").innerText(), "100 / 100");
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("un sort chaotique inflige ses dégâts et le pacte de Braise les renforce", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await page.addInitScript(() => {
      localStorage.setItem("forbiddenCodexSave", JSON.stringify({
        name: "Mage de test", level: 4, xp: 0, mana: 100, maxMana: 100, hp: 90, maxHp: 100,
        gold: 0, known: ["eclipse", "prison", "rewrite"], custom: [],
        campaign: { primary: "Ombre", secondary: "Réalité", stage: 2, resonance: { Ombre: 60, Temps: 0, "Âme": 0, Réalité: 60, Création: 0 }, progress: {}, choices: {}, echoes: [], awakened: false },
        cooldowns: {}, logs: [], activePact: { id: "ember", uses: 3 }, deck: [], relics: [], potions: 2, wins: 0, run: null, battle: null, saveVersion: 3
      }));
    });
    await page.reload({ waitUntil: "load" });
    await page.locator('[data-view="library"]').click();
    await page.locator('[data-spell="rewrite"]').click();
    await page.locator("#castBtn").click();
    assert.equal(await page.locator("#hpText").innerText(), "82 / 100");
    assert.equal(await page.locator("#gold").innerText(), "15");
    assert.equal(await page.locator("#manaText").innerText(), "25 / 100");
    const log = await page.locator("#fullLog").innerText();
    assert.match(log, /81 dégâts/);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});


test("la forge possède des réserves initiales et conserve les cinq essences", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await page.locator('[data-view="forge"]').click();
    const resources = await page.locator("#forgeMaterials").innerText();
    const essences = await page.locator("#forgeEssences").innerText();
    assert.match(resources, /5/);
    assert.match(resources, /2/);
    for (const school of ["Ombre", "Temps", "Âme", "Réalité", "Création"]) assert.ok(essences.includes(school));
    assert.equal(await page.locator("#forgeMastery .forge-mastery-row").count(), 5);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("les victoires apportent les matériaux propres aux Forges d'Ilmar", async () => {
  const { page, pageErrors } = await openGame();
  try {
    const finisher = { id: "forge_finisher", uid: "forge_victory", name: "Marteau de test", type: "attack", cost: 0, desc: "Vainc la cible.", icon: "⚒", damage: 300 };
    await installCombatSave(page, {
      card: finisher,
      enemy: { name: "Loup des brumes", kind: "wolf", hp: 48, maxHp: 48, atk: 0, xp: 0, gold: 10 },
      run: { active: true, floor: 0, route: [], bossesDefeated: 0, completed: false, failed: false, pending: "combat" }
    });
    await page.locator('[data-view="combat"]').click();
    await page.locator('#combatDeck [data-card="forge_victory"]').click();
    await page.evaluate(() => autoSave());
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.equal(saved.forge.dust, 7);
    assert.equal(saved.forge.essence.Ombre, 1);
    assert.match(await page.locator("#combatFeed").innerText(), /Récolte des Forges/);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("la forge fabrique un sort avec matériaux, affinité d'école et maîtrise persistante", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await installCombatSave(page, { card: null, run: null, battleOverride: null, level: 4 });
    await reloadWithSeededSave(page, {
      gold: 100,
      known: ["eclipse", "prison"],
      custom: [],
      forge: {
        dust: 20, cores: 3, unbound: 5,
        essence: { Ombre: 3, Temps: 2, "Âme": 2, Réalité: 2, Création: 2 },
        mastery: { Ombre: 0, Temps: 0, "Âme": 0, Réalité: 0, Création: 0 },
        crafted: 0, failures: 0, nextId: 1, history: []
      }
    }, "forge-success-recipe");
    await page.locator('[data-view="forge"]').click();
    await page.locator("#customName").fill("Éclat de la Première Forme");
    await page.locator("#customPower").evaluate(el => { el.value = "4"; el.dispatchEvent(new Event("input", { bubbles: true })); });
    await page.locator("#customRisk").selectOption("safe");
    await page.locator("#customEffect").selectOption("damage");
    await page.locator("#createSpell").click();
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.equal(saved.custom.length, 1);
    assert.equal(saved.custom[0].cost, 40);
    assert.equal(saved.custom[0].damage, 35);
    assert.equal(saved.custom[0].risk, 14);
    assert.equal(saved.custom[0].forgePower, 4);
    assert.equal(saved.forge.dust, 17);
    assert.equal(saved.forge.essence.Ombre, 2);
    assert.equal(saved.forge.mastery.Ombre, 1);
    assert.equal(saved.gold, 84);
    assert.match(await page.locator("#modalText").innerText(), /rejoint ton Codex/);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});


test("la maîtrise 2 débloque le Fil d'Écho et réduit le risque du sort forgé", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await installCombatSave(page, { card: null, run: null, battleOverride: null, level: 2 });
    await reloadWithSeededSave(page, {
      gold: 100, known: ["eclipse", "prison"], custom: [],
      forge: {
        dust: 20, cores: 3, unbound: 5,
        essence: { Ombre: 3, Temps: 0, "Âme": 0, Réalité: 0, Création: 0 },
        mastery: { Ombre: 2, Temps: 0, "Âme": 0, Réalité: 0, Création: 0 },
        crafted: 2, failures: 0, nextId: 3, history: []
      }
    }, "forge-echo-catalyst");
    await page.locator('[data-view="forge"]').click();
    const echo = page.locator('#customCatalyst option[value="echo"]');
    assert.equal(await echo.isDisabled(), false);
    await page.locator("#customCatalyst").selectOption("echo");
    await page.locator("#customName").fill("Seconde cousue");
    await page.locator("#createSpell").click();
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.equal(saved.custom.length, 1);
    assert.equal(saved.custom[0].forgeCatalyst, "echo");
    assert.equal(saved.custom[0].risk, 0);
    assert.equal(saved.custom[0].cooldown, 2);
    assert.equal(saved.forge.cores, 2);
    assert.equal(saved.forge.mastery.Ombre, 3);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("le partage du savoir d'Ilmar révèle le Noyau harmonique", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await installCombatSave(page, { card: null, run: null, battleOverride: null, level: 2 });
    await reloadWithSeededSave(page, {
      gold: 100, known: ["eclipse", "prison"], custom: [],
      campaign: {
        primary: "Ombre", secondary: "Temps", stage: 3,
        resonance: { Ombre: 60, Temps: 60, "Âme": 0, Réalité: 0, Création: 60 },
        progress: { combat: 0, exploration: 0, lore: 0, craft: 0, pact: 0 },
        choices: { memory: null, time: null, sharing: "share", balance: null },
        echoes: [], awakened: false, dissonanceAwakened: false,
        eventHistory: ["trial-creation"], eventChoices: { "trial-creation": "share" },
        storyFlags: ["trial-creation"]
      },
      forge: {
        dust: 20, cores: 3, unbound: 5,
        essence: { Ombre: 3, Temps: 0, "Âme": 0, Réalité: 0, Création: 0 },
        mastery: { Ombre: 0, Temps: 0, "Âme": 0, Réalité: 0, Création: 0 },
        crafted: 0, failures: 0, nextId: 1, history: []
      }
    }, "forge-ilmar-secret-catalyst");
    await page.locator('[data-view="forge"]').click();
    const ilmar = page.locator('#customCatalyst option[value="ilmar"]');
    assert.equal(await ilmar.isDisabled(), false);
    await page.locator("#customCatalyst").selectOption("ilmar");
    await page.locator("#customName").fill("Harmonie du premier pont");
    await page.locator("#createSpell").click();
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.equal(saved.custom.length, 1);
    assert.equal(saved.custom[0].forgeCatalyst, "ilmar");
    assert.equal(saved.custom[0].risk, 3);
    assert.equal(saved.forge.cores, 2);
    assert.equal(saved.forge.essence.Ombre, 1);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("une surcharge ratée consomme ses composants, blesse le forgeron et ne crée pas de sort", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await installCombatSave(page, { card: null, run: null, battleOverride: null, level: 2 });
    await reloadWithSeededSave(page, {
      hp: 100, gold: 100, known: ["eclipse", "prison"], custom: [],
      forge: {
        dust: 20, cores: 3, unbound: 5,
        essence: { Ombre: 0, Temps: 0, "Âme": 0, Réalité: 0, Création: 0 },
        mastery: { Ombre: 0, Temps: 0, "Âme": 0, Réalité: 0, Création: 0 },
        crafted: 0, failures: 0, nextId: 1, history: []
      }
    }, "forge-failure-overload");
    await page.locator('[data-view="forge"]').click();
    await page.locator("#customName").fill("Cœur de la Faille");
    await page.locator("#customRisk").selectOption("high");
    await page.evaluate(() => { Math.random = () => 0; });
    await page.locator("#createSpell").click();
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.equal(saved.custom.length, 0);
    assert.equal(saved.forge.failures, 1);
    assert.equal(saved.forge.dust, 19);
    assert.equal(saved.forge.unbound, 4);
    assert.equal(saved.hp, 92);
    assert.equal(saved.gold, 92);
    assert.match(await page.locator("#modalTitle").innerText(), /matrice se brise/i);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("une création forgée peut être démantelée pour récupérer une essence et de la poussière", async () => {
  const { page, pageErrors } = await openGame();
  try {
    page.on("dialog", dialog => dialog.accept());
    await installCombatSave(page, { card: null, run: null, battleOverride: null, level: 4 });
    await reloadWithSeededSave(page, {
      known: ["eclipse", "prison", "custom_ilmar_test"],
      custom: [{
        id: "custom_ilmar_test", name: "Garde du pont", school: "Création", rank: "Forgé",
        level: 1, cost: 60, damage: 0, cooldown: 3, risk: 12, shieldAmount: 28,
        description: "Égide issue d'Ilmar.", incantation: "Forma!", condition: "Forge.",
        effect: "shield", forgePower: 6, forgeQuality: "Stable", forgeCatalyst: "none"
      }],
      forge: {
        dust: 8, cores: 2, unbound: 1,
        essence: { Ombre: 0, Temps: 0, "Âme": 0, Réalité: 0, Création: 0 },
        mastery: { Ombre: 0, Temps: 0, "Âme": 0, Réalité: 0, Création: 1 },
        crafted: 1, failures: 0, nextId: 2, history: []
      }
    }, "forge-dismantle-return");
    await page.locator('[data-view="forge"]').click();
    await page.locator('[data-dismantle="custom_ilmar_test"]').click();
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.equal(saved.custom.length, 0);
    assert.equal(saved.known.includes("custom_ilmar_test"), false);
    assert.equal(saved.forge.dust, 10);
    assert.equal(saved.forge.essence.Création, 1);
    assert.match(await page.locator("#modalText").innerText(), /\+2 poussière/);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("la forge limite la puissance disponible au niveau du mage", async () => {
  const novice = await openGame();
  try {
    await novice.page.locator('[data-view="forge"]').click();
    assert.equal(await novice.page.locator("#customPower").getAttribute("max"), "2");
    assert.equal(await novice.page.locator("#powerValue").innerText(), "2 / 2");
    assert.deepEqual(novice.pageErrors, []);
  } finally {
    await novice.page.close();
  }

  const advanced = await openGame();
  try {
    await installCombatSave(advanced.page, {
      card: null, level: 4, run: null, battleOverride: null
    });
    await advanced.page.locator('[data-view="forge"]').click();
    assert.equal(await advanced.page.locator("#customPower").getAttribute("max"), "8");
    assert.equal(await advanced.page.locator("#powerValue").innerText(), "2 / 8");
    assert.deepEqual(advanced.pageErrors, []);
  } finally {
    await advanced.page.close();
  }
});

test("les rencontres normales et élites suivent la progression de l'expédition", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await installCombatSave(page, {
      card: null, battleOverride: null,
      run: { active: true, floor: 0, route: [] }
    });
    await page.locator('[data-view="combat"]').click();
    await page.locator('[data-node="combat"]').click();
    assert.equal(await page.locator("#enemyName").innerText(), "Araignée des cryptes");
    assert.equal(await page.locator("#combatEnemyHpText").innerText(), "68 / 68 PV");
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }

  const mid = await openGame();
  try {
    await installCombatSave(mid.page, {
      card: null, battleOverride: null,
      run: { active: true, floor: 4, route: [] }
    });
    await mid.page.locator('[data-view="combat"]').click();
    await mid.page.locator('[data-node="combat"]').click();
    assert.equal(await mid.page.locator("#enemyName").innerText(), "Sorcière des cendres");
    assert.equal(await mid.page.locator("#combatEnemyHpText").innerText(), "100 / 100 PV");
    assert.deepEqual(mid.pageErrors, []);
  } finally {
    await mid.page.close();
  }

  const late = await openGame();
  try {
    await installCombatSave(late.page, {
      card: null, battleOverride: null,
      run: { active: true, floor: 6, route: [] }
    });
    await late.page.locator('[data-view="combat"]').click();
    await late.page.locator('[data-node="elite"]').click();
    assert.equal(await late.page.locator("#enemyName").innerText(), "Élite — Drake du dernier sceau");
    assert.equal(await late.page.locator("#combatEnemyHpText").innerText(), "206 / 206 PV");
    assert.deepEqual(late.pageErrors, []);
  } finally {
    await late.page.close();
  }
});

test("les actions de récupération du refuge ne sont pas utilisables en expédition", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await installCombatSave(page, {
      card: null, hp: 50, battleOverride: null, run: { active: true, floor: 0, route: [] }
    });
    await page.locator("#restBtn").click();
    assert.equal(await page.locator("#hpText").innerText(), "50 / 100");
    assert.match(await page.locator("#modalText").innerText(), /sanctuaires de la carte/);
    await page.locator("#modalOk").click();
    await page.locator("#meditateBtn").click();
    assert.match(await page.locator("#modalText").innerText(), /réservée au refuge/);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});


test("la relique Batterie runique ne renforce que le premier tour", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await installCombatSave(page, {
      card: null, battleOverride: null, relics: [{ id: "battery" }],
      run: { active: true, floor: 0, route: [] }
    });
    await page.locator('[data-view="combat"]').click();
    await page.locator('[data-node="combat"]').click();
    assert.equal(await page.locator("#energyLarge").innerText(), "4 / 3");
    await page.locator("#endTurn").click();
    assert.equal(await page.locator("#energyLarge").innerText(), "3 / 3");
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("les élites et le boss paient une récompense proportionnelle à leur difficulté", async () => {
  const elite = await openGame();
  try {
    const finisher = { id: "finisher", uid: "elite_finisher", name: "Sentence de test", type: "attack", cost: 0, desc: "Inflige 300 dégâts.", icon: "⚖️", damage: 300 };
    await installCombatSave(elite.page, {
      card: finisher, battleOverride: null, run: { active: true, floor: 6, route: [] }
    });
    await elite.page.locator('[data-view="combat"]').click();
    await elite.page.locator('[data-node="elite"]').click();
    await elite.page.locator('#combatDeck [data-card="elite_finisher"]').click();
    assert.equal(await elite.page.locator("#gold").innerText(), "75");
    assert.equal(await elite.page.locator("#xpText").innerText(), "65 / 203");
    assert.deepEqual(elite.pageErrors, []);
  } finally {
    await elite.page.close();
  }

  const boss = await openGame();
  try {
    const finisher = { id: "finisher", uid: "boss_finisher", name: "Sentence de test", type: "attack", cost: 0, desc: "Inflige 300 dégâts.", icon: "⚖️", damage: 300 };
    await installCombatSave(boss.page, {
      card: finisher, battleOverride: null, run: { active: true, floor: 9, route: [] }
    });
    await boss.page.locator('[data-view="combat"]').click();
    await boss.page.locator('[data-node="boss"]').click();
    await boss.page.locator('#combatDeck [data-card="boss_finisher"]').click();
    assert.equal(await boss.page.locator("#gold").innerText(), "100");
    assert.equal(await boss.page.locator("#xpText").innerText(), "120 / 203");
    assert.equal(await boss.page.locator("#rewardPanel h3").innerText(), "🏆 La Flèche est conquise !");
    assert.equal(await boss.page.locator("#runMap .map-node.done").count(), 10);

    assert.deepEqual(boss.pageErrors, []);
  } finally {
    await boss.page.close();
  }
});


test("une ancienne création de soin conserve son effet après restauration", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await page.addInitScript(() => {
      localStorage.setItem("forbiddenCodexSave", JSON.stringify({
        name: "Mage ancien", level: 2, xp: 0, mana: 100, maxMana: 100, hp: 50, maxHp: 100,
        gold: 0, known: ["eclipse", "prison", "custom_oldheal"],
        campaign: { primary: "Âme", secondary: "Ombre", stage: 2, resonance: { Ombre: 60, Temps: 0, "Âme": 60, Réalité: 0, Création: 0 }, progress: {}, choices: {}, echoes: [], awakened: false },
        custom: [{
          id: "custom_oldheal", name: "Ancienne couture", school: "Âme", rank: "Personnalisé",
          level: 1, cost: 10, damage: 0, cooldown: 1, risk: 0, effect: "heal",
          description: "Ancienne création de soin.", incantation: "Anima Sana !", condition: "Création personnelle."
        }],
        cooldowns: {}, logs: [], deck: [], relics: [], potions: 2, wins: 0, run: null, battle: null, saveVersion: 2
      }));
    });
    await page.reload({ waitUntil: "load" });
    await page.locator('[data-view="library"]').click();
    await page.locator('[data-spell="custom_oldheal"]').click();
    await page.locator("#castBtn").click();
    assert.equal(await page.locator("#hpText").innerText(), "85 / 100");
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});


test("le cinquième étage propose un Gardien optionnel et le dixième impose le Drake", async () => {
  const mid = await openGame();
  try {
    await installCombatSave(mid.page, {
      card: null, battleOverride: null, run: { active: true, floor: 4, route: [] }
    });
    await mid.page.locator('[data-view="combat"]').click();
    assert.match(await mid.page.locator("#runMap").innerText(), /Sanctuaire du Gardien/);
    assert.match(await mid.page.locator("#runMap").innerText(), /Boss vaincus : 0 \/ 2/);
    await mid.page.locator('[data-node="boss"]').click();
    assert.equal(await mid.page.locator("#enemyName").innerText(), "BOSS — Gardien du sceau");
    assert.equal(await mid.page.locator("#combatEnemyHpText").innerText(), "209 / 209 PV");
    assert.equal(await mid.page.locator("#enemyIntent").innerText(), "Attaque : 23 dégâts");
    assert.deepEqual(mid.pageErrors, []);
  } finally {
    await mid.page.close();
  }

  const final = await openGame();
  try {
    await installCombatSave(final.page, {
      card: null, battleOverride: null, run: { active: true, floor: 9, route: [] }
    });
    await final.page.locator('[data-view="combat"]').click();
    assert.equal(await final.page.locator('#runMap [data-node="boss"]').count(), 1);
    await final.page.locator('[data-node="boss"]').click();
    assert.equal(await final.page.locator("#enemyName").innerText(), "BOSS FINAL — Drake du dernier sceau");
    assert.equal(await final.page.locator("#combatEnemyHpText").innerText(), "264 / 264 PV");
    assert.equal(await final.page.locator("#enemyIntent").innerText(), "Attaque : 25 dégâts");
    assert.deepEqual(final.pageErrors, []);
  } finally {
    await final.page.close();
  }
});

test("le Gardien annonce puis applique son sceau drainant", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await installCombatSave(page, {
      card: null,
      run: { active: true, floor: 4, route: ["combat", "combat", "combat", "rest"], pending: "boss" },
      battleOverride: {
        enemy: { name: "Gardien test", kind: "guardian", boss: true, bossId: "seal-guardian", hp: 200, maxHp: 200, atk: 13, xp: 0, gold: 0 },
        turn: 3, over: false, won: false, block: 0, energy: 3, maxEnergy: 3, weak: 0,
        hand: [], draw: [], discard: []
      }
    });
    await page.locator('[data-view="combat"]').click();
    assert.equal(await page.locator("#enemyIntent").innerText(), "Sceau drainant : 20 dégâts et -8 mana");
    await page.locator("#endTurn").click();
    assert.equal(await page.locator("#combatPlayerHpText").innerText(), "80 / 100 PV");
    assert.equal(await page.locator("#manaText").innerText(), "92 / 100");
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});


test("un Drake élite ordinaire n'utilise pas les capacités exclusives du boss final", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await installCombatSave(page, {
      card: null,
      run: { active: true, floor: 6, route: ["combat", "combat", "combat", "rest", "combat", "elite"], pending: "elite" },
      battleOverride: {
        enemy: { name: "Drake élite", kind: "dragon", hp: 206, maxHp: 206, atk: 23, xp: 0, gold: 0 },
        turn: 3, over: false, won: false, block: 10, energy: 3, maxEnergy: 3, weak: 0,
        hand: [], draw: [], discard: []
      }
    });
    await page.locator('[data-view="combat"]').click();
    assert.equal(await page.locator("#enemyIntent").innerText(), "Attaque : 23 dégâts");
    await page.locator("#endTurn").click();
    assert.equal(await page.locator("#combatPlayerHpText").innerText(), "87 / 100 PV");
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("le souffle du Drake ignore la moitié du blocage, comme annoncé", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await installCombatSave(page, {
      card: null,
      run: { active: true, floor: 9, route: Array(9).fill("combat"), pending: "boss" },
      battleOverride: {
        enemy: { name: "Drake test", kind: "dragon", boss: true, bossId: "final-drake", hp: 264, maxHp: 264, atk: 15, xp: 0, gold: 0 },
        turn: 3, over: false, won: false, block: 10, energy: 3, maxEnergy: 3, weak: 0,
        hand: [], draw: [], discard: []
      }
    });
    await page.locator('[data-view="combat"]').click();
    assert.equal(await page.locator("#enemyIntent").innerText(), "Souffle draconique : 24 dégâts (ignore 50 % du blocage)");
    await page.locator("#endTurn").click();
    assert.equal(await page.locator("#combatPlayerHpText").innerText(), "81 / 100 PV");
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("un boss entre en phase II à mi-vie et conserve cette phase après rechargement", async () => {
  const { page, pageErrors } = await openGame();
  try {
    const tap = { id: "tap", uid: "boss_phase_trigger", name: "Frappe de test", type: "attack", cost: 0, desc: "Inflige 1 dégât.", icon: "⚔️", damage: 1 };
    await installCombatSave(page, {
      card: tap,
      run: { active: true, floor: 9, route: Array(9).fill("combat"), pending: "boss" },
      battleOverride: {
        enemy: { name: "Drake test", kind: "dragon", boss: true, bossId: "final-drake", enraged: false, hp: 50, maxHp: 100, atk: 15, xp: 0, gold: 0 },
        turn: 1, over: false, won: false, block: 0, energy: 3, maxEnergy: 3, weak: 0,
        hand: [tap], draw: [], discard: []
      }
    });
    await page.locator('[data-view="combat"]').click();
    await page.locator('#combatDeck [data-card="boss_phase_trigger"]').click();
    assert.equal(await page.locator("#combatEnemyHpText").innerText(), "49 / 100 PV");
    assert.equal(await page.locator("#enemyIntent").innerText(), "Phase II — Attaque : 21 dégâts");
    await page.locator("#saveBtn").click();
    await page.reload({ waitUntil: "load" });
    await page.locator('[data-view="combat"]').click();
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.equal(saved.battle.enemy.bossId, "final-drake");
    assert.equal(saved.battle.enemy.enraged, true);
    assert.equal(await page.locator("#enemyIntent").innerText(), "Phase II — Attaque : 21 dégâts");
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("la victoire contre le Gardien enregistre le jalon et permet de poursuivre", async () => {
  const { page, pageErrors } = await openGame();
  try {
    const finisher = { id: "finisher", uid: "guardian_finisher", name: "Sentence de test", type: "attack", cost: 0, desc: "Inflige 300 dégâts.", icon: "⚖️", damage: 300 };
    await installCombatSave(page, {
      card: finisher, battleOverride: null,
      run: { active: true, floor: 4, route: ["combat", "combat", "combat", "rest"] }
    });
    await page.locator('[data-view="combat"]').click();
    await page.locator('[data-node="boss"]').click();
    await page.locator('#combatDeck [data-card="guardian_finisher"]').click();
    await page.locator("#modalOk").click();
    assert.equal(await page.locator("#continueRun").isVisible(), true);
    await page.locator("#continueRun").click();
    const progress = await page.locator("#runMap .expedition-progress").innerText();
    assert.match(progress, /Étage 6 \/ 10/);
    assert.match(progress, /Atelier des Premières Formes/);
    assert.match(progress, /Boss vaincus : 1 \/ 2/);
    await page.locator("#saveBtn").click();
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.equal(saved.run.bossesDefeated, 1);
    assert.equal(saved.run.floor, 5);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("une défaite termine proprement l'expédition et propose un redémarrage", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await installCombatSave(page, {
      card: null, hp: 1,
      battleOverride: {
        enemy: { name: "Cible létale", kind: "wolf", hp: 48, maxHp: 48, atk: 20, xp: 0, gold: 0 },
        turn: 1, over: false, won: false, block: 0, energy: 3, maxEnergy: 3, weak: 0,
        hand: [], draw: [], discard: []
      },
      run: { active: true, floor: 0, route: [] }
    });
    await page.locator('[data-view="combat"]').click();
    await page.locator("#endTurn").click();
    assert.equal(await page.locator("#battleState").innerText(), "Échouée");
    assert.match(await page.locator("#rewardPanel").innerText(), /Expédition interrompue/);
    assert.equal(await page.locator("#newRun").isVisible(), true);
    await page.locator("#newRun").click();
    assert.equal(await page.locator("#battleState").innerText(), "En expédition");
    assert.equal(await page.locator("#hpText").innerText(), "100 / 100");
    assert.equal(await page.locator("#manaText").innerText(), "100 / 100");
    assert.match(await page.locator("#runMap").innerText(), /Étage 1 \/ 10/);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});


test("les six nouveaux sorts ont des sceaux distincts et des conditions vérifiées", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await reloadWithSeededSave(page, {
      level: 5,
      casts: 30,
      gold: 250,
      pactsDone: 2,
      campaign: { primary: "Ombre", secondary: "Temps", stage: 2 }
    }, "grimoire-unlocks");
    await page.locator('[data-view="progress"]').click();
    const ids = ["sigilfracture", "soultempest", "worldbloom", "truthaegis", "paradoxheart", "lastdawn"];
    for (const id of ids) {
      assert.equal(await page.locator('[data-id="' + id + '"]').isEnabled(), true, id + " devrait être déverrouillable");
    }
    await page.locator('[data-id="sigilfracture"]').click();
    await page.locator('[data-view="library"]').click();
    await page.locator('[data-spell="sigilfracture"]').click();
    assert.match(await page.locator("#spellDetail").innerText(), /Brisure des sceaux/);
    await page.locator("#castBtn").click();
    assert.equal(await page.locator("#manaText").innerText(), "72 / 100");
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("le Pacte du Miroir rembourse une part du mana et restaure ses charges", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await page.locator('[data-view="pacts"]').click();
    await page.locator('[data-pact="mirror-contract"]').click();
    assert.equal(await page.locator("#hpText").innerText(), "88 / 100");
    await page.locator("#modalOk").click();
    await page.locator('[data-view="library"]').click();
    await page.locator('[data-spell="eclipse"]').click();
    await page.locator("#castBtn").click();
    assert.equal(await page.locator("#manaText").innerText(), "81 / 100");
    assert.match(await page.locator("#activePact").innerText(), /3/);
    await page.reload({ waitUntil: "load" });
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.equal(saved.activePact.id, "mirror-contract");
    assert.equal(saved.activePact.uses, 3);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("le Pacte de la Dette renforce les dégâts mais prélève du mana après le sort", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await reloadWithSeededSave(page, {
      campaign: { primary: "Ombre", secondary: "Temps", stage: 2 },
      known: ["eclipse", "prison"]
    }, "pacte-dette");
    await page.locator('[data-view="pacts"]').click();
    await page.locator('[data-pact="ledger"]').click();
    await page.locator("#modalOk").click();
    await page.locator('[data-view="library"]').click();
    await page.locator('[data-spell="prison"]').click();
    await page.locator("#castBtn").click();
    assert.equal(await page.locator("#manaText").innerText(), "72 / 100");
    assert.match(await page.locator("#fullLog").innerText(), /23 dégâts/);
    assert.match(await page.locator("#fullLog").innerText(), /prélève 8 mana/);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.equal(saved.activePact.id, "ledger");
    assert.equal(saved.activePact.uses, 2);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("le Pacte de la Chair renforce les soins et prélève sa contrepartie", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await reloadWithSeededSave(page, {
      hp: 50,
      known: ["eclipse", "prison", "soulmend"],
      campaign: { primary: "Ombre", secondary: "Âme" }
    }, "pacte-chair");
    await page.locator('[data-view="pacts"]').click();
    await page.locator('[data-pact="sanguine"]').click();
    await page.locator("#modalOk").click();
    await page.locator('[data-view="library"]').click();
    await page.locator('[data-spell="soulmend"]').click();
    await page.locator("#castBtn").click();
    assert.equal(await page.locator("#hpText").innerText(), "64 / 100");
    assert.match(await page.locator("#fullLog").innerText(), /restaure 27 points de vie/);
    assert.match(await page.locator("#fullLog").innerText(), /prélève 3 PV/);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});


test("l'expérience provient des victoires, pas des incantations ou de la méditation", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await page.locator('[data-spell="eclipse"]').click();
    await page.locator("#castBtn").click();
    assert.equal(await page.locator("#xpText").innerText(), "0 / 100");

    await page.locator("#meditateBtn").click();
    assert.equal(await page.locator("#manaText").innerText(), "100 / 100");
    assert.equal(await page.locator("#xpText").innerText(), "0 / 100");
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("une victoire accorde l'expérience, fait évoluer le rang et donne un point d'ascension", async () => {
  const { page, pageErrors } = await openGame();
  try {
    const finisher = { id: "finisher", uid: "level_up_finisher", name: "Finisseur de test", type: "attack", cost: 0, desc: "Vainc la cible.", icon: "⚖️", damage: 5 };
    await installCombatSave(page, {
      card: finisher,
      enemy: { name: "Cible d'ascension", hp: 1, maxHp: 48, xp: 125, gold: 0 },
      run: { active: true, floor: 0, route: [], pending: "combat" }
    });
    await page.locator('[data-view="combat"]').click();
    await page.locator('#combatDeck [data-card="level_up_finisher"]').click();
    await page.locator("#modalOk").click();
    assert.equal(await page.locator("#level").innerText(), "2");
    assert.equal(await page.locator("#xpText").innerText(), "25 / 203");
    await page.locator('[data-view="progress"]').click();
    assert.equal(await page.locator("#ascensionPoints").innerText(), "1");
    assert.match(await page.locator("#rankText").innerText(), /Novice/);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("un point d'ascension améliore la vitalité et persiste dans la sauvegarde", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await reloadWithSeededSave(page, {
      level: 2,
      xp: 25,
      hp: 80,
      maxHp: 105,
      ascensionPoints: 1,
      attributes: { vitality: 0, mana: 0, arcane: 0 }
    }, "ascension-vitalite");
    await page.locator('[data-view="progress"]').click();
    await page.locator("#upgradeVitality").click();
    assert.equal(await page.locator("#hpText").innerText(), "92 / 117");
    assert.equal(await page.locator("#ascensionPoints").innerText(), "0");
    await page.reload({ waitUntil: "load" });
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.equal(saved.attributes.vitality, 1);
    assert.equal(saved.ascensionPoints, 0);
    assert.equal(await page.locator("#hpText").innerText(), "92 / 117");
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("la maîtrise arcanique augmente les dégâts des sorts sans créer d'expérience artificielle", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await reloadWithSeededSave(page, {
      level: 2,
      ascensionPoints: 1,
      attributes: { vitality: 0, mana: 0, arcane: 0 }
    }, "ascension-maitrise");
    await page.locator('[data-view="progress"]').click();
    await page.locator("#upgradeArcane").click();
    await page.locator('[data-view="library"]').click();
    await page.locator('[data-spell="eclipse"]').click();
    await page.locator("#castBtn").click();
    assert.match(await page.locator("#fullLog").innerText(), /35 dégâts magiques/);
    assert.equal(await page.locator("#xpText").innerText(), "0 / 203");
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("une ancienne sauvegarde reçoit rétroactivement ses points d'ascension", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await reloadWithSeededSave(page, {
      level: 4,
      xp: 80,
      ascensionPoints: undefined,
      attributes: undefined
    }, "migration-ancien-leveling");
    await page.locator('[data-view="progress"]').click();
    assert.equal(await page.locator("#ascensionPoints").innerText(), "3");
    assert.match(await page.locator("#levelProgressText").innerText(), /80 \/ 416 XP/);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.equal(saved.saveVersion, 5);
    assert.equal(saved.ascensionPoints, 3);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});


test("la mise en page s'adapte au mobile et au grand écran sans débordement horizontal", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.evaluate(() => window.scrollTo(0, 0));
    const mobile = await page.evaluate(() => ({
      viewport: window.innerWidth,
      document: document.documentElement.scrollWidth,
      columns: getComputedStyle(document.querySelector(".grid")).gridTemplateColumns.split(" ").length,
      navColumns: getComputedStyle(document.querySelector(".nav")).gridTemplateColumns.split(" ").length,
      navButtonHeight: document.querySelector(".nav button").getBoundingClientRect().height,
      mainTop: document.querySelector("main.panel").getBoundingClientRect().top,
      asideBottom: document.querySelector("aside.panel").getBoundingClientRect().bottom
    }));
    assert.ok(mobile.document <= mobile.viewport + 1, JSON.stringify(mobile));
    assert.equal(mobile.columns, 1);
    assert.equal(mobile.navColumns, 2);
    assert.ok(mobile.navButtonHeight >= 44);
    assert.ok(mobile.mainTop >= mobile.asideBottom - 1);

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.evaluate(() => window.scrollTo(0, 0));
    const desktop = await page.evaluate(() => ({
      viewport: window.innerWidth,
      document: document.documentElement.scrollWidth,
      columns: getComputedStyle(document.querySelector(".grid")).gridTemplateColumns.split(" ").length,
      mainTop: document.querySelector("main.panel").getBoundingClientRect().top,
      asideTop: document.querySelector("aside.panel").getBoundingClientRect().top
    }));
    assert.ok(desktop.document <= desktop.viewport + 1, JSON.stringify(desktop));
    assert.equal(desktop.columns, 2);
    assert.ok(Math.abs(desktop.mainTop - desktop.asideTop) < 20);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("le moteur sonore produit un retour après activation volontaire", async () => {
  const page = await browser.newPage();
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  await page.addInitScript(() => {
    window.__codexAudioStarts = 0;
    class MockAudioContext {
      constructor() {
        this.currentTime = 0;
        this.state = "running";
        this.destination = {};
      }
      createOscillator() {
        return {
          type: "sine",
          frequency: { value: 0, setValueAtTime() {} },
          connect() {},
          start() { window.__codexAudioStarts += 1; },
          stop() {}
        };
      }
      createGain() {
        return {
          gain: { value: 1, setValueAtTime() {}, setTargetAtTime() {}, exponentialRampToValueAtTime() {} },
          connect() {}
        };
      }
      resume() { this.state = "running"; return Promise.resolve(); }
    }
    window.AudioContext = MockAudioContext;
    window.webkitAudioContext = MockAudioContext;
    Math.random = () => 0.99;
  });
  try {
    await page.goto(baseUrl, { waitUntil: "load" });
    await page.locator('#campaignContent [data-primary="Ombre"]').click();
    await page.locator('[data-view="library"]').click();
    await page.locator("#library.active #spellList [data-spell]").first().waitFor();
    await page.locator("#soundBtn").click();
    assert.equal(await page.locator("#soundBtn").getAttribute("aria-pressed"), "true");
    const startsAfterEnable = await page.evaluate(() => window.__codexAudioStarts);
    assert.ok(startsAfterEnable >= 1);

    await page.locator('[data-spell="eclipse"]').click();
    await page.locator("#castBtn").click();
    const startsAfterCast = await page.evaluate(() => window.__codexAudioStarts);
    assert.ok(startsAfterCast > startsAfterEnable);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});


test("les effets audio et la musique roguelite sont indépendants et activables", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await page.locator("#soundBtn").click();
    assert.equal(await page.locator("#soundBtn").getAttribute("aria-pressed"), "true");
    await page.locator("#musicBtn").click();
    assert.equal(await page.locator("#musicBtn").getAttribute("aria-pressed"), "true");
    assert.deepEqual(pageErrors, []);
    const audioState = await page.evaluate(() => ({
      sfx: localStorage.getItem("codexSoundEnabled"),
      music: localStorage.getItem("codexMusicEnabled"),
      engine: typeof window.CodexAudio?.play
    }));
    assert.deepEqual(audioState, { sfx: "true", music: "true", engine: "function" });
    await page.locator("#musicBtn").click();
    assert.equal(await page.locator("#musicBtn").getAttribute("aria-pressed"), "false");
  } finally {
    await page.close();
  }
});


test("les effets de combat VFX se déclenchent, restent plafonnés et respectent le mode réduit", async () => {
  const { page, pageErrors } = await openGame();
  try {
    const firstBurst = await page.evaluate(() => {
      const started = window.CodexVFX?.burst("critical", { target: "#enemyFighter" });
      return { started, stats: window.CodexVFX?.getStats(), canvas: !!document.querySelector("#codexVfxCanvas") };
    });
    assert.equal(firstBurst.started, true);
    assert.equal(firstBurst.canvas, true);
    assert.ok(firstBurst.stats.particleCount > 0);
    assert.ok(firstBurst.stats.particleCount <= firstBurst.stats.maxParticles);

    await page.emulateMedia({ reducedMotion: "reduce" });
    const reduced = await page.evaluate(() => {
      window.CodexVFX.clear();
      window.CodexVFX.burst("boss", { target: "#enemyFighter" });
      return window.CodexVFX.getStats();
    });
    assert.equal(reduced.reducedMotion, true);
    assert.ok(reduced.particleCount <= 20);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});


test("les cinq écoles déclenchent chacune une signature visuelle lors de l'incantation", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await page.locator('[data-spell="eclipse"]').click();
    await page.locator("#castBtn").click();
    assert.equal(await page.locator("#spellDetail .codex-spell-overlay.school-shadow").count(), 1,
      "Une vraie incantation d'Ombre doit afficher son effet visuel.");

    const schools = [
      ["Ombre", "school-shadow"],
      ["Temps", "school-time"],
      ["Âme", "school-soul"],
      ["Réalité", "school-reality"],
      ["Création", "school-creation"],
      ["Axiomance", "school-axiomance"]
    ];
    for (const [school, className] of schools) {
      const active = await page.evaluate(([name, expectedClass]) => {
        const shown = window.CodexVFX.spell(name, "#spellDetail");
        const overlay = document.querySelector("#spellDetail .codex-spell-overlay");
        return { shown, className: overlay?.classList.contains(expectedClass) ?? false };
      }, [school, className]);
      assert.deepEqual(active, { shown: true, className: true }, school);
    }
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});


test("les cinq signatures donnent chacune une incantation de départ et verrouillent les écoles non choisies", async () => {
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  const choices = [
    ["Ombre", "eclipse"],
    ["Temps", "prison"],
    ["Âme", "soulmend"],
    ["Réalité", "mirror"],
    ["Création", "nova"]
  ];
  try {
    for (let index = 0; index < choices.length; index++) {
      await page.goto(baseUrl, { waitUntil: "load" });
      await page.locator("#campaignContent [data-primary]").first().waitFor({ timeout: 8000 });
      assert.equal(await page.locator("#campaignContent [data-primary]").count(), 5);
      assert.equal(await page.locator("#campaign").evaluate(el => el.classList.contains("active")), true);
      const [school, starter] = choices[index];
      await page.locator('#campaignContent [data-primary="' + school + '"]').click();
      const result = await page.evaluate(id => {
        const save = JSON.parse(localStorage.getItem("forbiddenCodexSave"));
        const card = document.querySelector('#spellList [data-spell="' + id + '"]');
        return { primary: save.campaign.primary, known: save.known.includes(id), unlocked: !!card && !card.classList.contains("locked") };
      }, starter);
      assert.deepEqual(result, { primary: school, known: true, unlocked: true }, school);
      if (index < choices.length - 1) await page.addInitScript(() => localStorage.removeItem("forbiddenCodexSave"));
    }
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("la seconde signature se débloque au niveau 2 après trois victoires", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await reloadWithSeededSave(page, {
      level: 2,
      wins: 3,
      campaign: { primary: "Ombre", secondary: null, stage: 1 }
    }, "campaign-secondary");
    await page.locator('[data-view="campaign"]').click();
    assert.equal(await page.locator('[data-secondary]').count(), 4);
    await page.locator('[data-secondary="Temps"]').click();
    const save = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.equal(save.campaign.secondary, "Temps");
    assert.ok(save.known.includes("prison"));
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("l'Axiomance exige les cinq résonances, les catégories d'expérience et les choix narratifs", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await reloadWithSeededSave(page, {
      level: 6,
      wins: 10,
      campaign: {
        primary: "Ombre",
        secondary: "Temps",
        stage: 5,
        resonance: { Ombre: 60, Temps: 60, "Âme": 60, Réalité: 60, Création: 60 },
        progress: { combat: 500, exploration: 100, lore: 90, craft: 30, pact: 30 },
        choices: { memory: "protect", time: "continue", sharing: "share", balance: null },
        echoes: ["Âme", "Réalité", "Création"],
        storyFlags: ["trial-ombre", "trial-temps", "trial-ame", "trial-realite", "trial-creation"],
        eventHistory: ["trial-ombre", "trial-temps", "trial-ame", "trial-realite", "trial-creation"],
        awakened: false
      }
    }, "campaign-axiomance");
    await page.locator('[data-view="campaign"]').click();
    await page.locator('[data-choice-key="balance"][data-choice="renounce"]').click();
    await page.locator('[data-awaken="true"]').click();
    const save = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.equal(save.campaign.awakened, true);
    assert.ok(save.known.includes("axiomance-origin"));
    // L'éveil affiche un message de confirmation : le fermer avant de naviguer.
    await page.locator("#modalOk").click();
    await page.locator('[data-view="library"]').click();
    await page.locator('#spellList [data-spell="axiomance-origin"]').waitFor();
    assert.equal(await page.locator('#spellList [data-spell="axiomance-origin"]').evaluate(el => el.classList.contains("locked")), false);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});


test("une épreuve de signature propose un choix, survit au rechargement et modifie la chronique", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await reloadWithSeededSave(page, {
      run: { active: true, floor: 0, route: [], bossesDefeated: 0, completed: false, failed: false, pending: null, rewardClaimed: false, relicRewardClaimed: false },
      battle: null,
      campaign: { primary: "Ombre", secondary: "Temps", stage: 2 }
    }, "campaign-trial-ombre");
    await page.locator('[data-view="combat"]').click();
    await page.locator('[data-node="event"]').click();
    await page.locator('#rewardPanel [data-story-event="trial-ombre"]').waitFor();
    assert.match(await page.locator("#rewardPanel").innerText(), /Maelis/);
    assert.match(await page.locator("#rewardPanel").innerText(), /La cloche qui se souvient/);
    await page.reload({ waitUntil: "load" });
    await page.locator('#rewardPanel [data-story-event="trial-ombre"]').waitFor();
    await page.locator('[data-campaign-event-choice="preserve"]').click();
    let save = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.ok(save.campaign.storyFlags.includes("trial-ombre"));
    assert.equal(save.campaign.eventChoices["trial-ombre"], "preserve");
    assert.ok(save.campaign.resonance.Ombre >= 80);
    await page.locator("#continueCampaignEvent").click();
    save = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.equal(save.run.floor, 1);
    assert.equal(save.run.pending, null);
    assert.ok(save.campaign.eventHistory.includes("trial-ombre"));
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("l'Axiomance reste verrouillée tant que les cinq épreuves de signature ne sont pas accomplies", async () => {
  const { page } = await openGame();
  try {
    await reloadWithSeededSave(page, {
      level: 6,
      wins: 10,
      campaign: {
        primary: "Ombre",
        secondary: "Temps",
        stage: 5,
        resonance: { Ombre: 60, Temps: 60, "Âme": 60, Réalité: 60, Création: 60 },
        progress: { combat: 500, exploration: 100, lore: 90, craft: 30, pact: 30 },
        choices: { memory: "protect", time: "continue", sharing: "share", balance: "renounce" },
        storyFlags: ["trial-ombre", "trial-temps", "trial-ame", "trial-realite"],
        echoes: ["Âme", "Réalité", "Création"],
        awakened: false
      }
    }, "campaign-axiomance-missing-trial");
    await page.locator('[data-view="campaign"]').click();
    assert.equal(await page.locator('[data-awaken="true"]').count(), 0);
    assert.match(await page.locator("#campaignContent").innerText(), /Épreuve de la Création/);
    assert.match(await page.locator("#campaignContent").innerText(), /Rencontre à découvrir/);
  } finally {
    await page.close();
  }
});

test("l'épilogue de l'Axiomance révèle l'identité du Sans-Trace au fil de deux rencontres", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await reloadWithSeededSave(page, {
      level: 10,
      wins: 20,
      run: { active: true, floor: 7, route: Array(7).fill("combat"), bossesDefeated: 1, completed: false, failed: false, pending: null, rewardClaimed: false, relicRewardClaimed: false },
      battle: null,
      campaign: {
        primary: "Ombre",
        secondary: "Temps",
        stage: 6,
        awakened: true,
        eventHistory: [],
        eventChoices: {},
        storyFlags: []
      }
    }, "campaign-axiomance-epilogue");
    await page.locator('[data-view="combat"]').click();
    await page.locator('[data-node="event"]').waitFor();
    await page.locator('[data-node="event"]').click();
    await page.locator('#rewardPanel [data-story-event="axiomance-name"]').waitFor();
    assert.match(await page.locator("#rewardPanel").innerText(), /Nyx/);
    assert.match(await page.locator("#rewardPanel").innerText(), /Le nom sous les cinq sceaux/);
    await page.locator('[data-campaign-event-choice="remember"]').click();
    let save = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.ok(save.campaign.storyFlags.includes("axiomance-name-heard"));
    assert.equal(save.campaign.eventChoices["axiomance-name"], "remember");
    await page.locator("#continueCampaignEvent").click();
    save = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.equal(save.run.floor, 8);

    await page.locator('[data-node="event"]').waitFor();
    await page.locator('[data-node="event"]').click();
    await page.locator('#rewardPanel [data-story-event="axiomance-heart"]').waitFor();
    assert.match(await page.locator("#rewardPanel").innerText(), /Aveline/);
    assert.match(await page.locator("#rewardPanel").innerText(), /Le cœur sous la Fracture/);
    await page.locator('[data-campaign-event-choice="open"]').click();
    save = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.ok(save.campaign.storyFlags.includes("axiomance-codex-shared"));
    assert.equal(save.campaign.eventChoices["axiomance-heart"], "open");
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("la Dissonance ne s'éveille qu'avec les choix et les cinq épreuves de domination", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await reloadWithSeededSave(page, {
      level: 6,
      wins: 10,
      campaign: {
        primary: "Ombre",
        secondary: "Temps",
        stage: 5,
        resonance: { Ombre: 60, Temps: 60, "Âme": 60, Réalité: 60, Création: 60 },
        progress: { combat: 500, exploration: 100, lore: 90, craft: 30, pact: 30 },
        choices: { memory: "erase", time: "rewrite", sharing: "hoard", balance: null },
        echoes: ["Âme", "Réalité", "Création"],
        storyFlags: ["trial-ombre-fractured", "trial-temps-bound", "trial-ame-absorbed", "trial-realite-shattered", "trial-creation-hoarded"],
        eventHistory: ["trial-ombre", "trial-temps", "trial-ame", "trial-realite", "trial-creation"],
        eventChoices: { "trial-ombre": "silence", "trial-temps": "keep", "trial-ame": "take", "trial-realite": "shatter", "trial-creation": "hoard" },
        awakened: false,
        dissonanceAwakened: false
      }
    }, "campaign-dissonance");
    await page.locator('[data-view="campaign"]').click();
    await page.locator('[data-choice-key="balance"][data-choice="claim"]').click();
    await page.locator('[data-awaken-dissonance="true"]').waitFor();
    await page.locator('[data-awaken-dissonance="true"]').click();
    const save = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.equal(save.campaign.dissonanceAwakened, true);
    assert.equal(save.campaign.awakened, false);
    for (const id of ["dissonance-fracture", "dissonance-decree", "dissonance-crown"]) assert.ok(save.known.includes(id));
    await page.locator("#modalOk").click();
    await page.locator('[data-view="library"]').click();
    await page.locator('[data-filter="Dissonance"]').click();
    await page.locator('#spellList [data-spell="dissonance-fracture"]').waitFor();
    assert.equal(await page.locator('#spellList [data-spell="dissonance-fracture"]').evaluate(el => el.classList.contains("locked")), false);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("un choix de domination conserve une épreuve inversée dans la chronique", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await reloadWithSeededSave(page, {
      run: { active: true, floor: 0, route: [], bossesDefeated: 0, completed: false, failed: false, pending: null, rewardClaimed: false, relicRewardClaimed: false },
      battle: null,
      campaign: { primary: "Ombre", secondary: "Temps", stage: 2 }
    }, "campaign-trial-ombre-dark");
    await page.locator('[data-view="combat"]').click();
    await page.locator('[data-node="event"]').click();
    await page.locator('#rewardPanel [data-story-event="trial-ombre"]').waitFor();
    await page.locator('[data-campaign-event-choice="silence"]').click();
    const save = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.ok(save.campaign.storyFlags.includes("trial-ombre-fractured"));
    assert.equal(save.campaign.eventChoices["trial-ombre"], "silence");
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("l'épilogue de la Dissonance suit une voie narrative distincte", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await reloadWithSeededSave(page, {
      level: 10,
      wins: 20,
      run: { active: true, floor: 7, route: Array(7).fill("combat"), bossesDefeated: 1, completed: false, failed: false, pending: null, rewardClaimed: false, relicRewardClaimed: false },
      battle: null,
      campaign: {
        primary: "Ombre",
        secondary: "Temps",
        stage: 6,
        awakened: false,
        dissonanceAwakened: true,
        eventHistory: [],
        eventChoices: {},
        storyFlags: []
      }
    }, "campaign-dissonance-epilogue");
    await page.locator('[data-view="combat"]').click();
    await page.locator('[data-node="event"]').waitFor();
    await page.locator('[data-node="event"]').click();
    await page.locator('#rewardPanel [data-story-event="dissonance-name"]').waitFor();
    assert.match(await page.locator("#rewardPanel").innerText(), /Nyx/);
    await page.locator('[data-campaign-event-choice="inscribe"]').click();
    let save = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.ok(save.campaign.storyFlags.includes("dissonance-name-inscribed"));
    await page.locator("#continueCampaignEvent").click();
    save = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.equal(save.run.floor, 8);
    await page.locator('[data-node="event"]').waitFor();
    await page.locator('[data-node="event"]').click();
    await page.locator('#rewardPanel [data-story-event="dissonance-heart"]').waitFor();
    assert.match(await page.locator("#rewardPanel").innerText(), /Aveline/);
    await page.locator('[data-campaign-event-choice="bind"]').click();
    save = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.ok(save.campaign.storyFlags.includes("dissonance-codex-bound"));
    await page.locator("#sacrificeDissonancePeace").waitFor();
    assert.match(await page.locator("#rewardPanel").innerText(), /dernier vestige de ton rêve de paix/);
    await page.locator("#sacrificeDissonancePeace").click();
    await page.locator("#modalOk").click();
    save = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.ok(save.campaign.storyFlags.includes("dissonance-peace-sacrificed"));
    assert.equal(save.campaign.eventChoices["dissonance-name"], "inscribe");
    assert.equal(save.campaign.eventChoices["dissonance-heart"], "bind");
    assert.match(await page.locator("#rewardPanel").innerText(), /rêve de paix a été consumé/);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("la console admin refuse les autres comptes et réserve ses commandes au propriétaire GitHub", async () => {
  const { page, pageErrors } = await openGame();
  let githubLogin = "un-autre-compte";
  const testToken = "github_pat_ADMIN_TEST_TOKEN_NEVER_REAL";
  try {
    await page.route("https://api.github.com/user", route => {
      if (route.request().method() === "OPTIONS") {
        return route.fulfill({
          status: 204,
          headers: {
            "access-control-allow-origin": "*",
            "access-control-allow-methods": "GET, OPTIONS",
            "access-control-allow-headers": "authorization, accept, x-github-api-version"
          }
        });
      }
      return route.fulfill({
        status: 200,
        headers: { "access-control-allow-origin": "*" },
        contentType: "application/json",
        body: JSON.stringify({ login: githubLogin })
      });
    });
    await page.locator("#adminAccessBtn").click();
    assert.equal(await page.locator("#adminPanel").isVisible(), false);
    await page.locator("#adminToken").fill(testToken);
    await page.locator("#adminLoginBtn").click();
    await page.locator("#adminLoginStatus.error").waitFor();
    assert.match(await page.locator("#adminLoginStatus").innerText(), /Accès refusé/);
    assert.equal(await page.locator("#adminToken").inputValue(), "");
    assert.equal(await page.locator("#adminNavBtn").isVisible(), false);

    githubLogin = "Dexterxion";
    await page.locator("#adminToken").fill(testToken);
    await page.locator("#adminLoginBtn").click();
    await page.locator("#adminPanel:not([hidden])").waitFor();
    assert.equal(await page.locator("#adminNavBtn").isVisible(), true);
    assert.equal(await page.locator("#adminToken").inputValue(), "");

    const saveBefore = await page.evaluate(() => localStorage.getItem("forbiddenCodexSave"));
    assert.equal(saveBefore.includes(testToken), false);
    await page.locator("#adminGoldAmount").fill("125");
    await page.locator("#adminGrantGold").click();
    assert.equal(await page.locator("#gold").innerText(), "125");
    await page.locator("#adminAwakenDissonance").click();
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.equal(saved.campaign.dissonanceAwakened, true);
    assert.equal(saved.campaign.awakened, false);
    assert.ok(saved.known.includes("dissonance-fracture"));

    await page.locator("#adminLogoutBtn").click();
    assert.equal(await page.locator("#adminPanel").isVisible(), false);
    assert.equal(await page.locator("#adminNavBtn").isVisible(), false);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});



test("les sorts narratifs et les signatures secrètes sont utilisables directement dans l'arène", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await installCombatSave(page, {
      card: null,
      enemy: { hp: 120, maxHp: 120, atk: 0 },
      battleOverride: {
        enemy: { name: "Cible des signatures", kind: "wolf", hp: 120, maxHp: 120, atk: 0, xp: 0, gold: 0 },
        turn: 1, over: false, won: false, block: 0, energy: 3, maxEnergy: 3,
        weak: 0, poison: 0, burn: 0, hand: [], draw: [], discard: [], spellUsed: false
      }
    });
    await reloadWithSeededSave(page, {
      level: 10,
      mana: 100,
      maxMana: 100,
      hp: 100,
      maxHp: 100,
      known: ["eclipse", "prison", "frost", "voidstep", "chronobreak", "sigilfracture"],
      campaign: {
        primary: "Ombre", secondary: "Temps", stage: 6,
        resonance: { Ombre: 60, Temps: 60, "Âme": 60, Réalité: 60, Création: 60 },
        progress: { combat: 500, exploration: 100, lore: 90, craft: 30, pact: 30 },
        choices: { memory: "protect", time: "continue", sharing: "share", balance: "renounce" },
        echoes: ["Âme", "Réalité", "Création"], awakened: true, dissonanceAwakened: false,
        eventHistory: [], eventChoices: {}, storyFlags: [], activeEvent: null
      }
    }, "battle-story-spells");
    await page.locator('[data-view="combat"]').click();

    for (const id of ["eclipse", "prison", "frost", "voidstep", "chronobreak", "sigilfracture", "axiomance-origin", "axiomance-heart", "axiomance-sanctuary"]) {
      await page.locator('#combatSpellList [data-combat-spell="' + id + '"]').waitFor();
    }
    await page.locator('[data-combat-spell="eclipse"]').click();
    assert.equal(await page.locator("#combatEnemyHpText").innerText(), "86 / 120 PV");
    assert.equal(await page.locator("#manaText").innerText(), "75 / 100");
    assert.equal(await page.locator('[data-combat-spell="prison"]').isDisabled(), true);

    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.equal(saved.battle.spellUsed, true);
    assert.equal(saved.cooldowns.eclipse, 4);

    await page.locator("#endTurn").click();
    assert.match(await page.locator("#turnLabel").innerText(), /Tour 2/);
    await page.locator('[data-combat-spell="prison"]').click();
    assert.equal(await page.locator("#combatEnemyHpText").innerText(), "68 / 120 PV");
    assert.equal(await page.locator("#manaText").innerText(), "55 / 100");

    await page.locator("#endTurn").click();
    await page.locator('[data-combat-spell="axiomance-origin"]').click();
    assert.equal(await page.locator("#combatEnemyHpText").innerText(), "10 / 120 PV");
    assert.equal(await page.locator("#manaText").innerText(), "7 / 100");
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("les sorts personnalisés appliquent leurs soins, protections, drains et effets chaotiques en combat", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await installCombatSave(page, {
      card: null,
      hp: 40,
      enemy: { hp: 120, maxHp: 120, atk: 0 },
      battleOverride: {
        enemy: { name: "Cible des effets", kind: "wolf", hp: 120, maxHp: 120, atk: 0, xp: 0, gold: 0 },
        turn: 1, over: false, won: false, block: 0, energy: 3, maxEnergy: 3,
        weak: 0, poison: 0, burn: 0, hand: [], draw: [], discard: [], spellUsed: false
      }
    });
    const custom = [
      { id: "custom_heal", name: "Soin de test", school: "Ombre", rank: "Test", level: 1, cost: 10, damage: 0, cooldown: 1, risk: 0, healAmount: 20, description: "Restaure 20 PV.", incantation: "Vita!", condition: "Test.", effect: "heal" },
      { id: "custom_shield", name: "Égide de test", school: "Ombre", rank: "Test", level: 1, cost: 10, damage: 0, cooldown: 1, risk: 0, shieldAmount: 15, description: "Accorde 15 blocage.", incantation: "Aegis!", condition: "Test.", effect: "shield" },
      { id: "custom_drain", name: "Drain de test", school: "Ombre", rank: "Test", level: 1, cost: 10, damage: 12, cooldown: 1, risk: 0, manaGain: 20, description: "Frappe et rend 20 mana.", incantation: "Draco!", condition: "Test.", effect: "drain" },
      { id: "custom_chaos", name: "Chaos de test", school: "Ombre", rank: "Test", level: 1, cost: 10, damage: 15, cooldown: 1, risk: 0, selfCost: 5, goldGain: 8, description: "Frappe au prix de 5 PV.", incantation: "Chaos!", condition: "Test.", effect: "chaos" }
    ];
    await reloadWithSeededSave(page, {
      mana: 100,
      maxMana: 100,
      custom,
      known: ["eclipse", "prison", ...custom.map(spell => spell.id)]
    }, "battle-custom-spells");
    await page.locator('[data-view="combat"]').click();

    await page.locator('[data-combat-spell="custom_heal"]').click();
    assert.equal(await page.locator("#combatPlayerHpText").innerText(), "60 / 100 PV");
    assert.equal(await page.locator("#manaText").innerText(), "90 / 100");
    await page.locator("#endTurn").click();

    await page.locator('[data-combat-spell="custom_shield"]').click();
    assert.equal(await page.locator("#blockValue").innerText(), "15");
    await page.locator("#endTurn").click();

    await page.locator('[data-combat-spell="custom_drain"]').click();
    assert.equal(await page.locator("#combatEnemyHpText").innerText(), "108 / 120 PV");
    assert.equal(await page.locator("#manaText").innerText(), "90 / 100");
    await page.locator("#endTurn").click();

    await page.locator('[data-combat-spell="custom_chaos"]').click();
    assert.equal(await page.locator("#combatEnemyHpText").innerText(), "93 / 120 PV");
    assert.equal(await page.locator("#combatPlayerHpText").innerText(), "53 / 100 PV");
    assert.equal(await page.locator("#gold").innerText(), "8");
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("les sorts de Dissonance deviennent des actions de combat après leur éveil narratif", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await installCombatSave(page, {
      card: null,
      enemy: { hp: 120, maxHp: 120, atk: 0 },
      battleOverride: {
        enemy: { name: "Cible de la Rupture", kind: "wolf", hp: 120, maxHp: 120, atk: 0, xp: 0, gold: 0 },
        turn: 1, over: false, won: false, block: 0, energy: 3, maxEnergy: 3,
        weak: 0, poison: 0, burn: 0, hand: [], draw: [], discard: [], spellUsed: false
      }
    });
    await reloadWithSeededSave(page, {
      level: 10,
      mana: 100,
      known: ["eclipse", "prison"],
      campaign: {
        primary: "Ombre", secondary: "Temps", stage: 6,
        resonance: { Ombre: 60, Temps: 60, "Âme": 60, Réalité: 60, Création: 60 },
        progress: { combat: 500, exploration: 100, lore: 90, craft: 30, pact: 30 },
        choices: { memory: "erase", time: "rewrite", sharing: "hoard", balance: "claim" },
        echoes: ["Âme", "Réalité", "Création"], awakened: false, dissonanceAwakened: true,
        eventHistory: [], eventChoices: {}, storyFlags: [], activeEvent: null
      }
    }, "battle-dissonance-spells");
    await page.locator('[data-view="combat"]').click();

    for (const id of ["dissonance-fracture", "dissonance-decree", "dissonance-crown"]) {
      await page.locator('#combatSpellList [data-combat-spell="' + id + '"]').waitFor();
    }
    await page.locator('[data-combat-spell="dissonance-decree"]').click();
    assert.equal(await page.locator("#combatEnemyHpText").innerText(), "44 / 120 PV");
    assert.equal(await page.locator("#combatPlayerHpText").innerText(), "88 / 100 PV");
    assert.equal(await page.locator("#manaText").innerText(), "68 / 100");
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});


test("un sort à risque applique réellement son contrecoup et son tribut personnel en combat", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await installCombatSave(page, {
      card: null,
      enemy: { hp: 120, maxHp: 120, atk: 0 },
      battleOverride: {
        enemy: { name: "Cible du contrecoup", kind: "wolf", hp: 120, maxHp: 120, atk: 0, xp: 0, gold: 0 },
        turn: 1, over: false, won: false, block: 0, energy: 3, maxEnergy: 3,
        weak: 0, poison: 0, burn: 0, hand: [], draw: [], discard: [], spellUsed: false
      }
    });
    await reloadWithSeededSave(page, {
      level: 10,
      hp: 100,
      mana: 500,
      maxMana: 500,
      known: ["eclipse", "prison"],
      campaign: {
        primary: "Ombre", secondary: "Temps", stage: 6,
        resonance: { Ombre: 60, Temps: 60, "Âme": 60, Réalité: 60, Création: 60 },
        progress: { combat: 500, exploration: 100, lore: 90, craft: 30, pact: 30 },
        choices: { memory: "erase", time: "rewrite", sharing: "hoard", balance: "claim" },
        echoes: ["Âme", "Réalité", "Création"], awakened: false, dissonanceAwakened: true,
        eventHistory: [], eventChoices: {}, storyFlags: [], activeEvent: null
      }
    }, "battle-dissonance-risk-trigger");
    await page.locator('[data-view="combat"]').click();

    const fracture = page.locator('[data-combat-spell="dissonance-fracture"]');
    await fracture.waitFor();
    const cardText = await fracture.locator("xpath=..").innerText();
    assert.match(cardText, /Contrecoup 42 % · −34 PV \/ −16 mana sur échec/);
    assert.match(cardText, /Tribut personnel : −20 PV/);

    await page.evaluate(() => { Math.random = () => 0; });
    await fracture.click();

    assert.equal(await page.locator("#combatEnemyHpText").innerText(), "22 / 120 PV");
    assert.equal(await page.locator("#combatPlayerHpText").innerText(), "46 / 100 PV");
    assert.equal(await page.locator("#manaText").innerText(), "410 / 500");
    assert.equal(await page.locator("#gold").innerText(), "40");
    assert.match(await page.locator("#fullLog").innerText(), /CONTRECOUP/);
    assert.match(await page.locator("#modalText").innerText(), /34 points de vie et 16 mana/);

    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.equal(saved.hp, 46);
    assert.equal(saved.mana, 410);
    assert.equal(saved.battle.enemy.hp, 22);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});


test("le calcul du contrecoup couvre les sorts de base, avancés et les deux signatures secrètes", async () => {
  const { page, pageErrors } = await openGame();
  try {
    const spells = await page.evaluate(() => {
      state.campaign.awakened = true;
      state.campaign.dissonanceAwakened = false;
      renderAll();
      state.campaign.awakened = false;
      state.campaign.dissonanceAwakened = true;
      renderAll();
      return allSpells().filter(spell => Number.isFinite(spell.risk) && spell.risk > 0)
        .map(spell => ({ id: spell.id, school: spell.school, cost: spell.cost, risk: spell.risk }));
    });
    assert.ok(spells.length >= 30, "Tous les sorts à risque doivent être inclus dans l'audit.");
    assert.ok(spells.some(spell => spell.school === "Axiomance"));
    assert.ok(spells.some(spell => spell.school === "Dissonance"));
    for (const spell of spells) {
      const penalty = await page.evaluate(({ cost, risk }) => calculateSpellBacklash(cost, risk), spell);
      assert.ok(penalty.hp >= 4, spell.id + " doit infliger une perte de PV en cas d'échec.");
      assert.ok(penalty.mana >= 3, spell.id + " doit infliger une perte de mana en cas d'échec.");
    }
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("la forge très risquée applique un contrecoup proportionnel à son risque", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await installCombatSave(page, {
      card: null,
      enemy: { hp: 120, maxHp: 120, atk: 0 },
      battleOverride: {
        enemy: { name: "Cible de la forge", kind: "wolf", hp: 120, maxHp: 120, atk: 0, xp: 0, gold: 0 },
        turn: 1, over: false, won: false, block: 0, energy: 3, maxEnergy: 3,
        weak: 0, poison: 0, burn: 0, hand: [], draw: [], discard: [], spellUsed: false
      }
    });
    await reloadWithSeededSave(page, {
      hp: 100,
      mana: 200,
      maxMana: 200,
      known: ["eclipse", "prison", "custom_risk"],
      custom: [{
        id: "custom_risk", name: "Fournaise instable", school: "Ombre", rank: "Test",
        level: 1, cost: 100, damage: 60, cooldown: 5, risk: 90, effect: "damage",
        description: "Une création de test à risque extrême.", incantation: "Ignis!"
      }],
      campaign: { primary: "Ombre", secondary: "Temps", stage: 2 }
    }, "battle-custom-extreme-risk");
    await page.locator('[data-view="combat"]').click();
    const risky = page.locator('[data-combat-spell="custom_risk"]');
    await risky.waitFor();
    assert.match(await risky.locator("xpath=..").innerText(), /Contrecoup 90 % · −72 PV \/ −45 mana sur échec/);
    await page.evaluate(() => { Math.random = () => 0; });
    await risky.click();
    assert.equal(await page.locator("#combatPlayerHpText").innerText(), "28 / 100 PV");
    assert.equal(await page.locator("#manaText").innerText(), "55 / 200");
    assert.equal(await page.locator("#combatEnemyHpText").innerText(), "60 / 120 PV");
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("les contrecoups de Décret du silence et Couronne de l’Unique sont réellement sévères", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await installCombatSave(page, {
      card: null,
      enemy: { hp: 1200, maxHp: 1200, atk: 0 },
      battleOverride: {
        enemy: { name: "Cible des sceaux", kind: "wolf", hp: 1200, maxHp: 1200, atk: 0, xp: 0, gold: 0 },
        turn: 1, over: false, won: false, block: 0, energy: 3, maxEnergy: 3,
        weak: 0, poison: 0, burn: 0, hand: [], draw: [], discard: [], spellUsed: false
      }
    });
    await reloadWithSeededSave(page, {
      hp: 100, mana: 500, maxMana: 500, level: 10,
      campaign: {
        primary: "Ombre", secondary: "Temps", stage: 6,
        awakened: false, dissonanceAwakened: true,
        eventHistory: [], eventChoices: {}, storyFlags: []
      }
    }, "battle-dissonance-all-backlashes");
    await page.locator('[data-view="combat"]').click();
    await page.evaluate(() => { Math.random = () => 0; });

    await page.locator('[data-combat-spell="dissonance-decree"]').click();
    assert.equal(await page.locator("#combatEnemyHpText").innerText(), "1124 / 1200 PV");
    assert.equal(await page.locator("#combatPlayerHpText").innerText(), "58 / 100 PV");
    assert.equal(await page.locator("#manaText").innerText(), "455 / 500");
    await page.locator("#modalOk").click();

    await page.locator("#endTurn").click();
    await page.locator('[data-combat-spell="dissonance-crown"]').click();
    assert.equal(await page.locator("#blockValue").innerText(), "88");
    assert.equal(await page.locator("#combatPlayerHpText").innerText(), "7 / 100 PV");
    assert.equal(await page.locator("#manaText").innerText(), "377 / 500");
    const logText = await page.locator("#fullLog").innerText();
    const battleLogText = await page.locator("#combatFeed").innerText();
    assert.match(logText, /CONTRECOUP/);
    assert.match(battleLogText, /12 PV de tribut personnel/);
    assert.match(battleLogText, /14 PV de tribut personnel/);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});


test("le Pacte du Voile réduit à la fois le risque et la gravité du contrecoup", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await installCombatSave(page, {
      card: null,
      enemy: { hp: 120, maxHp: 120, atk: 0 },
      battleOverride: {
        enemy: { name: "Cible du Voile", kind: "wolf", hp: 120, maxHp: 120, atk: 0, xp: 0, gold: 0 },
        turn: 1, over: false, won: false, block: 0, energy: 3, maxEnergy: 3,
        weak: 0, poison: 0, burn: 0, hand: [], draw: [], discard: [], spellUsed: false
      }
    });
    await reloadWithSeededSave(page, {
      hp: 100, mana: 500, maxMana: 500,
      activePact: { id: "veil", uses: 3 },
      campaign: {
        primary: "Ombre", secondary: "Temps", stage: 6,
        awakened: false, dissonanceAwakened: true,
        eventHistory: [], eventChoices: {}, storyFlags: []
      }
    }, "battle-dissonance-veil-pact");
    await page.locator('[data-view="combat"]').click();
    const fracture = page.locator('[data-combat-spell="dissonance-fracture"]');
    assert.match(await fracture.locator("xpath=..").innerText(), /Contrecoup 26 % · −21 PV \/ −10 mana sur échec/);
    await page.evaluate(() => { Math.random = () => 0; });
    await fracture.click();
    assert.equal(await page.locator("#combatPlayerHpText").innerText(), "59 / 100 PV");
    assert.equal(await page.locator("#manaText").innerText(), "416 / 500");
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("la Dissonance conserve sa puissance quand le jet de risque est favorable", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await installCombatSave(page, {
      card: null,
      enemy: { hp: 120, maxHp: 120, atk: 0 },
      battleOverride: {
        enemy: { name: "Cible du sort risqué", kind: "wolf", hp: 120, maxHp: 120, atk: 0, xp: 0, gold: 0 },
        turn: 1, over: false, won: false, block: 0, energy: 3, maxEnergy: 3,
        weak: 0, poison: 0, burn: 0, hand: [], draw: [], discard: [], spellUsed: false
      }
    });
    await reloadWithSeededSave(page, {
      hp: 100, mana: 500, maxMana: 500,
      campaign: {
        primary: "Ombre", secondary: "Temps", stage: 6,
        awakened: false, dissonanceAwakened: true,
        eventHistory: [], eventChoices: {}, storyFlags: []
      }
    }, "battle-dissonance-risk-success");
    await page.locator('[data-view="combat"]').click();
    await page.locator('[data-combat-spell="dissonance-fracture"]').click();
    assert.equal(await page.locator("#combatPlayerHpText").innerText(), "80 / 100 PV");
    assert.equal(await page.locator("#manaText").innerText(), "426 / 500");
    assert.doesNotMatch(await page.locator("#fullLog").innerText(), /CONTRECOUP/);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("le sacrifice du rêve de paix neutralise les contrecoups et tributs de Dissonance", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await installCombatSave(page, {
      card: null,
      enemy: { hp: 1200, maxHp: 1200, atk: 0 },
      battleOverride: {
        enemy: { name: "Cible du Souverain", kind: "wolf", hp: 1200, maxHp: 1200, atk: 0, xp: 0, gold: 0 },
        turn: 1, over: false, won: false, block: 0, energy: 3, maxEnergy: 3,
        weak: 0, poison: 0, burn: 0, hand: [], draw: [], discard: [], spellUsed: false
      }
    });
    await reloadWithSeededSave(page, {
      hp: 100, mana: 500, maxMana: 500, level: 10,
      campaign: {
        primary: "Ombre", secondary: "Temps", stage: 6,
        awakened: false, dissonanceAwakened: true,
        eventHistory: ["dissonance-name", "dissonance-heart"],
        eventChoices: { "dissonance-name": "inscribe", "dissonance-heart": "bind" },
        storyFlags: ["dissonance-name-inscribed", "dissonance-codex-bound", "dissonance-peace-sacrificed"]
      }
    }, "battle-dissonance-mastered");
    await page.locator('[data-view="combat"]').click();
    await page.evaluate(() => { Math.random = () => 0; });

    const fracture = page.locator('[data-combat-spell="dissonance-fracture"]');
    assert.match(await fracture.locator("xpath=..").innerText(), /Dissonance maîtrisée · aucun contrecoup propre/);
    assert.match(await fracture.locator("xpath=..").innerText(), /Tribut personnel neutralisé/);
    await fracture.click();
    assert.equal(await page.locator("#combatPlayerHpText").innerText(), "100 / 100 PV");
    assert.equal(await page.locator("#manaText").innerText(), "426 / 500");

    await page.locator("#endTurn").click();
    await page.locator('[data-combat-spell="dissonance-decree"]').click();
    assert.equal(await page.locator("#combatPlayerHpText").innerText(), "99 / 100 PV");
    assert.equal(await page.locator("#manaText").innerText(), "394 / 500");

    await page.locator("#endTurn").click();
    await page.locator('[data-combat-spell="dissonance-crown"]').click();
    assert.equal(await page.locator("#combatPlayerHpText").innerText(), "95 / 100 PV");
    assert.equal(await page.locator("#manaText").innerText(), "330 / 500");
    assert.equal(await page.locator("#blockValue").innerText(), "88");
    assert.doesNotMatch(await page.locator("#fullLog").innerText(), /CONTRECOUP|tribut personnel/);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("le Pacte de la Dette prélève réellement son mana après un sort de combat", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await installCombatSave(page, {
      card: null,
      enemy: { hp: 120, maxHp: 120, atk: 0 },
      battleOverride: {
        enemy: { name: "Cible du pacte de dette", kind: "wolf", hp: 120, maxHp: 120, atk: 0, xp: 0, gold: 0 },
        turn: 1, over: false, won: false, block: 0, energy: 3, maxEnergy: 3,
        weak: 0, poison: 0, burn: 0, hand: [], draw: [], discard: [], spellUsed: false
      }
    });
    await reloadWithSeededSave(page, {
      mana: 100,
      activePact: { id: "ledger", uses: 3 },
      known: ["eclipse", "prison"],
      campaign: { primary: "Ombre", secondary: "Temps", stage: 2 }
    }, "battle-ledger-penalty");
    await page.locator('[data-view="combat"]').click();

    const prison = page.locator('[data-combat-spell="prison"]');
    assert.match(await prison.locator("xpath=..").innerText(), /Pacte : −8 mana après/);
    await prison.click();

    assert.equal(await page.locator("#manaText").innerText(), "72 / 100");
    assert.equal(await page.locator("#combatEnemyHpText").innerText(), "97 / 120 PV");
    assert.match(await page.locator("#fullLog").innerText(), /prélève 8 mana/);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.equal(saved.activePact.uses, 2);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});

test("le Pacte de la Chair prélève réellement des PV après un sort de soin en combat", async () => {
  const { page, pageErrors } = await openGame();
  try {
    await installCombatSave(page, {
      card: null,
      hp: 50,
      enemy: { hp: 120, maxHp: 120, atk: 0 },
      battleOverride: {
        enemy: { name: "Cible du pacte vital", kind: "wolf", hp: 120, maxHp: 120, atk: 0, xp: 0, gold: 0 },
        turn: 1, over: false, won: false, block: 0, energy: 3, maxEnergy: 3,
        weak: 0, poison: 0, burn: 0, hand: [], draw: [], discard: [], spellUsed: false
      }
    });
    await reloadWithSeededSave(page, {
      hp: 50,
      mana: 100,
      activePact: { id: "sanguine", uses: 3 },
      known: ["eclipse", "prison", "soulmend"],
      campaign: { primary: "Ombre", secondary: "Âme", stage: 2 }
    }, "battle-sanguine-penalty");
    await page.locator('[data-view="combat"]').click();

    const soulmend = page.locator('[data-combat-spell="soulmend"]');
    assert.match(await soulmend.locator("xpath=..").innerText(), /Pacte : −3 PV après/);
    await soulmend.click();

    assert.equal(await page.locator("#combatPlayerHpText").innerText(), "74 / 100 PV");
    assert.equal(await page.locator("#manaText").innerText(), "72 / 100");
    assert.match(await page.locator("#fullLog").innerText(), /prélève 3 PV/);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("forbiddenCodexSave")));
    assert.equal(saved.activePact.uses, 2);
    assert.deepEqual(pageErrors, []);
  } finally {
    await page.close();
  }
});
