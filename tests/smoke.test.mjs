import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../assets/css/style.css", import.meta.url), "utf8");
const game = readFileSync(new URL("../src/game.js", import.meta.url), "utf8");
const extension = readFileSync(new URL("../src/combat-extension.js", import.meta.url), "utf8");

test("le document charge les ressources locales du jeu", () => {
  assert.match(html, /assets\/css\/style\.css/);
  assert.match(html, /src\/game\.js/);
  assert.match(html, /src\/combat-extension\.js/);
  assert.doesNotMatch(html, /(?:src|href)=["']https?:\/\//i);
});

test("les identifiants HTML sont uniques", () => {
  const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]);
  assert.equal(ids.length, new Set(ids).size, "Un identifiant HTML est déclaré plusieurs fois.");
});

test("les vues et commandes principales sont présentes", () => {
  for (const id of ["library", "combat", "progress", "forge", "pacts", "journal", "startBattle", "saveBtn"]) {
    assert.match(html, new RegExp('id="' + id + '"'));
  }
});

test("les styles et les deux scripts ne sont pas vides", () => {
  assert.ok(css.length > 1000);
  assert.ok(game.length > 1000);
  assert.ok(extension.length > 1000);
});

test("les corrections de déblocage et de sauvegarde sont présentes", () => {
  assert.match(game, /let condition=state\.level>=s\.level/);
  assert.match(game, /\$\("saveBtn"\)\.onclick=save/);
  assert.match(game, /const SAVE_VERSION=2/);
  assert.match(game, /function sanitizeSave\(parsed\)/);
  assert.match(game, /function sanitizeBattle\(battle\)/);
  assert.match(game, /escapeHtml\(c\.name\)/);
});

test("la restauration des sauvegardes valide les données avant de les réutiliser", () => {
  assert.match(game, /function sanitizeCard\(card\)/);
  assert.match(game, /function sanitizeEnemy\(enemy\)/);
  assert.match(game, /function boundedNumber\(value,fallback,min,max\)/);
  assert.match(game, /Sauvegarde ignorée : format invalide/);
});

test("l'export libère son URL temporaire après le téléchargement", () => {
  assert.match(game, /setTimeout\(\(\)=>URL\.revokeObjectURL\(url\),1000\)/);
});
