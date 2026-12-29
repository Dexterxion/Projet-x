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
  ["/src/game.js", "src/game.js"],
  ["/src/combat-extension.js", "src/combat-extension.js"],
]);
const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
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
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  page.addInitScript(() => {
    // Rend les jets aléatoires reproductibles pour les tests de gameplay.
    Math.random = () => 0.99;
  });
  await page.goto(baseUrl, { waitUntil: "load" });
  await page.locator("#spellList [data-spell]").first().waitFor();
  return { page, pageErrors };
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
