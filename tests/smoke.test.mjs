import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../assets/css/style.css", import.meta.url), "utf8");
const game = readFileSync(new URL("../src/game.js", import.meta.url), "utf8");
const extension = readFileSync(new URL("../src/combat-extension.js", import.meta.url), "utf8");
const audio = readFileSync(new URL("../src/audio-engine.js", import.meta.url), "utf8");
const vfx = readFileSync(new URL("../src/vfx-engine.js", import.meta.url), "utf8");
const campaign = readFileSync(new URL("../src/campaign.js", import.meta.url), "utf8");
const admin = readFileSync(new URL("../src/admin.js", import.meta.url), "utf8");
const manifest = readFileSync(new URL("../manifest.webmanifest", import.meta.url), "utf8");
const serviceWorker = readFileSync(new URL("../service-worker.js", import.meta.url), "utf8");
const icon = readFileSync(new URL("../assets/icons/codex.svg", import.meta.url), "utf8");

test("le document charge les ressources locales du jeu", () => {
  assert.match(html, /assets\/css\/style\.css/);
  assert.match(html, /src\/vfx-engine\.js/);
  assert.match(html, /src\/audio-engine\.js/);
  assert.match(html, /src\/game\.js/);
  assert.match(html, /src\/combat-extension\.js/);
  assert.match(html, /src\/campaign\.js/);
  assert.match(html, /src\/admin\.js/);
  assert.match(serviceWorker, /codex-shell-v8/);
  assert.match(serviceWorker, /src\/admin\.js/);
  assert.match(serviceWorker, /src\/campaign\.js/);
  assert.match(serviceWorker, /src\/vfx-engine\.js/);
  assert.match(serviceWorker, /src\/audio-engine\.js/);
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
  assert.ok(audio.length > 1000);
  assert.ok(vfx.length > 5000);
  assert.ok(campaign.length > 10000);
});

test("les corrections de déblocage et de sauvegarde sont présentes", () => {
  assert.match(game, /let condition=state\.level>=s\.level/);
  assert.match(game, /\$\("saveBtn"\)\.onclick=save/);
  assert.match(game, /const SAVE_VERSION=5/);
  assert.match(game, /sanitizeCampaignData\(legacyCampaign/);
  assert.match(game, /function sanitizeSave\(parsed/);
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

test("la sauvegarde peut être importée de manière bornée", () => {
  assert.match(html, /id="importBtn"/);
  assert.match(html, /id="importFile"/);
  assert.match(game, /const MAX_SAVE_FILE_BYTES=1024\*1024/);
  assert.match(game, /sanitizeSave\(parsed,createInitialState\(\)\)/);
  assert.match(game, /validSpellIds/);
});

test("le shell PWA est local et met en cache les ressources nécessaires", () => {
  const parsedManifest = JSON.parse(manifest);
  assert.equal(parsedManifest.start_url, "./");
  assert.equal(parsedManifest.scope, "./");
  assert.match(html, /rel="manifest" href="manifest\.webmanifest"/);
  assert.match(serviceWorker, /assets\/css\/style\.css/);
  assert.match(serviceWorker, /src\/combat-extension\.js/);
  assert.match(icon, /<svg/);
  assert.match(game, /registerOfflineSupport\(\)/);
});

test("les commandes clavier et la réduction des animations sont prévues", () => {
  assert.match(html, /class="skip-link"/);
  assert.match(html, /aria-modal="true"/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion:reduce/);
});


test("la bande-son procédurale originale et ses événements sont documentés", () => {
  assert.match(audio, /const cues=/);
  for (const cue of ["cast", "hit", "victory", "defeat", "level", "boss", "pact"]) {
    assert.match(audio, new RegExp(cue));
  }
  assert.match(html, /id="musicBtn"/);
  assert.match(game, /setMusicEnabled/);
});


test("le moteur VFX est procédural, plafonné et sensible à la réduction des animations", () => {
  assert.match(vfx, /const PRESETS\s*=/);
  assert.match(vfx, /maxParticles/);
  assert.match(vfx, /prefers-reduced-motion/);
  assert.match(vfx, /CodexVFX/);
  assert.match(vfx, /SCHOOL_STYLES/);
  assert.match(vfx, /Axiomance/);
  assert.match(vfx, /Dissonance/);
  assert.match(css, /school-dissonance/);
  assert.match(vfx, /function spell\(/);
  for (const effect of ["cast", "impact", "critical", "heal", "shield", "poison", "burn", "boss", "victory", "death"]) {
    assert.match(vfx, new RegExp(effect));
  }
  assert.match(extension, /CodexVFX/);
  assert.match(game, /CodexVFX\?\.spell\(s\.school/);
});


test("la campagne possède cinq signatures, une seconde école et une voie secrète conditionnelle", () => {
  for (const school of ["Ombre", "Temps", "Âme", "Réalité", "Création"]) {
    assert.match(campaign, new RegExp(school));
  }
  assert.match(campaign, /soulmend/);
  assert.match(campaign, /mirror/);
  assert.match(campaign, /nova/);
  assert.match(campaign, /function choosePrimary/);
  assert.match(campaign, /function chooseSecondary/);
  assert.match(campaign, /function fusionChecks/);
  assert.match(campaign, /function awakenAxiomance/);
  assert.match(campaign, /Axiomance/);
  assert.match(campaign, /500/);
  assert.match(campaign, /exploration.*100/s);
  assert.match(campaign, /choices\.balance==="renounce"/);
  assert.match(campaign, /function dissonanceChecks/);
  assert.match(campaign, /choices\.balance==="claim"/);
  for (const id of ["dissonance-fracture", "dissonance-decree", "dissonance-crown"]) assert.ok(campaign.includes(id));
  assert.match(campaign, /dissonanceAwakened/);
  assert.match(game, /dissonanceAwakened/);
  assert.match(game, /Dissonance"\]\.includes\(parsed\.filter\)/);
  assert.match(html, /data-filter="Dissonance"/);
  assert.match(game, /campaign:\{primary:null/);
});


test("les rencontres de campagne sont persistantes et les cinq épreuves conditionnent la fusion", () => {
  for (const id of ["trial-ombre", "trial-temps", "trial-ame", "trial-realite", "trial-creation"]) {
    assert.ok(campaign.includes(id), "Épreuve manquante : " + id);
  }
  assert.match(campaign, /function chooseCampaignEvent/);
  assert.match(campaign, /function restoreCampaignEvent/);
  assert.match(campaign, /function pickCampaignEvent/);
  assert.match(game, /eventHistory:/);
  assert.match(game, /storyFlags:/);
  assert.match(campaign, /axiomance-name/);
  assert.match(campaign, /axiomance-heart/);
  assert.match(campaign, /\(data\.awakened\|\|data\.dissonanceAwakened\)&&epilogueId/);
  assert.match(game, /r\.floor===7&&\(state\.campaign\?\.awakened\|\|state\.campaign\?\.dissonanceAwakened\)/);
});


test("la console admin est réservée au compte GitHub propriétaire et ne stocke pas le jeton", () => {
  assert.match(admin, /OWNER_LOGIN="Dexterxion"/);
  assert.match(admin, /https:\/\/api\.github\.com\/user/);
  assert.match(admin, /profile\?\.login!==OWNER_LOGIN/);
  assert.match(admin, /credentials:"omit"/);
  assert.doesNotMatch(admin, /localStorage|sessionStorage/);
  assert.match(html, /id="adminPanel".*hidden/);
  assert.match(html, /id="adminNavBtn".*hidden/);
});
