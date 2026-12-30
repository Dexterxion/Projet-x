/* Codex VFX — effets visuels procéduraux, sans images ni dépendances tierces.
 * Génération Canvas 2D légère, plafonnée et compatible avec prefers-reduced-motion.
 * Code original distribué avec le projet sous Apache-2.0.
 */
(() => {
  "use strict";

  const PRESETS = {
    cast:     { count: 34, colors: ["#bb8cff", "#e4c7ff", "#8b5cff", "#f0d7a2"], speed: 150, life: .55, size: 2.8, ring: true, rune: true, direction: "radial" },
    impact:   { count: 28, colors: ["#fff1d0", "#ffb56b", "#d85c82", "#b78cff"], speed: 205, life: .42, size: 3.2, ring: true, direction: "radial" },
    critical: { count: 72, colors: ["#fff4cf", "#ffcb70", "#ff668c", "#c47bff"], speed: 255, life: .7, size: 4.1, ring: true, direction: "radial" },
    heal:     { count: 30, colors: ["#a5ffd4", "#55dca7", "#e0ffe9"], speed: 105, life: .85, size: 3.2, direction: "up" },
    shield:   { count: 26, colors: ["#9be8ff", "#62aaff", "#e3f7ff"], speed: 125, life: .65, size: 3, ring: true, rune: true, direction: "radial" },
    poison:   { count: 28, colors: ["#9cdb76", "#57b889", "#d4ff9c"], speed: 90, life: .9, size: 3.5, direction: "up" },
    burn:     { count: 34, colors: ["#fff0a0", "#ffad4d", "#ff694f", "#d64a63"], speed: 155, life: .7, size: 3.8, direction: "up" },
    boss:     { count: 92, colors: ["#ff526f", "#b83270", "#ffb36b", "#d9a0ff"], speed: 235, life: .9, size: 4.3, ring: true, rune: true, direction: "radial" },
    victory:  { count: 76, colors: ["#ffe5a0", "#fff6d5", "#c8a0ff", "#8fe6c2"], speed: 170, life: 1.15, size: 3.7, direction: "up" },
    death:    { count: 58, colors: ["#a7a0c9", "#6e658d", "#d47c91", "#30263d"], speed: 125, life: .95, size: 4, ring: true, direction: "radial" }
  };

  const reducedQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  let reducedMotion = !!reducedQuery?.matches;
  let arena = null;
  let canvas = null;
  let context = null;
  let observer = null;
  let particles = [];
  let rings = [];
  let frameHandle = 0;
  let lastFrame = 0;
  let width = 0;
  let height = 0;
  const maxParticles = Math.max(48, Math.min(180, (navigator.hardwareConcurrency || 4) * 18));

  function getArena() {
    if (!arena || !arena.isConnected) arena = document.getElementById("arena");
    return arena;
  }

  function resizeCanvas() {
    if (!canvas || !context || !arena) return;
    const rect = arena.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.6);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function ensureCanvas() {
    const host = getArena();
    if (!host) return false;
    if (canvas && canvas.isConnected) return true;
    canvas = document.createElement("canvas");
    canvas.id = "codexVfxCanvas";
    canvas.className = "codex-vfx-canvas";
    canvas.setAttribute("aria-hidden", "true");
    host.appendChild(canvas);
    context = canvas.getContext("2d", { alpha: true, desynchronized: true });
    if (!context) {
      canvas.remove();
      canvas = null;
      return false;
    }
    resizeCanvas();
    if ("ResizeObserver" in window) {
      observer = new ResizeObserver(resizeCanvas);
      observer.observe(host);
    } else {
      window.addEventListener("resize", resizeCanvas, { passive: true });
    }
    return true;
  }

  function resolvePoint(options) {
    if (Number.isFinite(options.x) && Number.isFinite(options.y)) {
      return { x: options.x * width, y: options.y * height };
    }
    if (options.target) {
      try {
        const target = document.querySelector(options.target);
        if (target) {
          const rect = target.getBoundingClientRect();
          const hostRect = arena.getBoundingClientRect();
          return {
            x: rect.left - hostRect.left + rect.width / 2,
            y: rect.top - hostRect.top + rect.height / 2
          };
        }
      } catch (error) {
        // Un sélecteur invalide ne doit jamais bloquer le combat.
      }
    }
    return { x: width * .5, y: height * .47 };
  }

  function pulseTarget(options, presetName) {
    const host = getArena();
    if (presetName === "boss" && host) {
      host.classList.remove("vfx-boss-wave");
      void host.offsetWidth;
      host.classList.add("vfx-boss-wave");
      window.setTimeout(() => host.classList.remove("vfx-boss-wave"), reducedMotion ? 180 : 850);
    }
    if (!options.target) return;
    try {
      const target = document.querySelector(options.target);
      if (!target) return;
      const className = presetName === "heal" ? "vfx-heal"
        : presetName === "shield" ? "vfx-shield"
        : presetName === "boss" ? "vfx-boss"
        : "vfx-impact";
      target.classList.remove("vfx-heal", "vfx-shield", "vfx-boss", "vfx-impact");
      void target.offsetWidth;
      target.classList.add(className);
      window.setTimeout(() => target.classList.remove(className), reducedMotion ? 180 : 650);
    } catch (error) {
      // Les effets restent décoratifs : toute erreur de cible est ignorée.
    }
  }

  function addRing(point, color, strength, rune = false) {
    rings.push({
      x: point.x,
      y: point.y,
      radius: 8,
      speed: 175 * strength,
      life: reducedMotion ? .16 : .52,
      maxLife: reducedMotion ? .16 : .52,
      color,
      rune,
      rotation: Math.random() * Math.PI * 2,
      spin: rune ? -1.1 : .25
    });
  }

  function startLoop() {
    if (!frameHandle && !document.hidden) {
      lastFrame = 0;
      frameHandle = window.requestAnimationFrame(drawFrame);
    }
  }

  function drawFrame(timestamp) {
    frameHandle = 0;
    if (document.hidden || !context || !canvas) return;
    const delta = lastFrame ? Math.min(.04, (timestamp - lastFrame) / 1000) : .016;
    lastFrame = timestamp;
    context.clearRect(0, 0, width, height);

    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.age += delta;
      if (p.age >= p.life) {
        particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * delta;
      p.y += p.vy * delta;
      p.vy += p.gravity * delta;
      p.rotation += p.spin * delta;
      const alpha = Math.max(0, 1 - p.age / p.life);
      context.globalAlpha = alpha;
      context.fillStyle = p.color;
      context.strokeStyle = p.color;
      if (p.shape === "streak") {
        context.lineWidth = Math.max(1, p.size * .55);
        context.beginPath();
        context.moveTo(p.x - p.vx * .035, p.y - p.vy * .035);
        context.lineTo(p.x, p.y);
        context.stroke();
      } else if (p.shape === "square") {
        context.save();
        context.translate(p.x, p.y);
        context.rotate(p.rotation);
        context.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        context.restore();
      } else {
        context.beginPath();
        context.arc(p.x, p.y, Math.max(.5, p.size * alpha), 0, Math.PI * 2);
        context.fill();
      }
    }

    for (let i = rings.length - 1; i >= 0; i -= 1) {
      const ring = rings[i];
      ring.life -= delta;
      if (ring.life <= 0) {
        rings.splice(i, 1);
        continue;
      }
      const alpha = ring.life / ring.maxLife;
      context.globalAlpha = alpha * .72;
      context.strokeStyle = ring.color;
      context.lineWidth = reducedMotion ? 1 : 2;
      context.beginPath();
      context.save();
      context.translate(ring.x, ring.y);
      ring.rotation += ring.spin * delta;
      context.rotate(ring.rotation);
      context.beginPath();
      context.arc(0, 0, ring.radius, 0, Math.PI * 2);
      context.stroke();
      if (ring.rune) {
        for (let mark = 0; mark < 12; mark += 1) {
          const angle = mark * Math.PI / 6;
          const inner = ring.radius * (mark % 3 === 0 ? .78 : .88);
          context.beginPath();
          context.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
          context.lineTo(Math.cos(angle) * ring.radius, Math.sin(angle) * ring.radius);
          context.stroke();
        }
      }
      context.restore();
      ring.radius += ring.speed * delta;
    }

    context.globalAlpha = 1;
    if (particles.length || rings.length) frameHandle = window.requestAnimationFrame(drawFrame);
    else lastFrame = 0;
  }

  function burst(name, options = {}) {
    reducedMotion = !!reducedQuery?.matches;
    if (reducedMotion) clear();
    const presetName = PRESETS[name] ? name : "impact";
    const preset = PRESETS[presetName];
    if (!ensureCanvas()) return false;

    const strength = Math.max(.35, Math.min(1.8, Number(options.strength) || 1));
    const point = resolvePoint(options);
    const requested = reducedMotion ? 0 : Math.round(preset.count * strength);
    const available = Math.max(0, maxParticles - particles.length);
    const count = Math.min(requested, available);
    const durationScale = 1;

    for (let i = 0; i < count; i += 1) {
      let angle = Math.random() * Math.PI * 2;
      if (preset.direction === "up") angle = -Math.PI / 2 + (Math.random() - .5) * 1.45;
      const speed = (preset.speed * (.35 + Math.random() * .85)) * strength;
      const color = preset.colors[Math.floor(Math.random() * preset.colors.length)];
      particles.push({
        x: point.x + (Math.random() - .5) * 14,
        y: point.y + (Math.random() - .5) * 14,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: preset.direction === "up" ? -26 : 115,
        life: preset.life * durationScale * (.72 + Math.random() * .55),
        age: 0,
        size: preset.size * (.65 + Math.random() * .8),
        color,
        shape: Math.random() > .58 ? "streak" : (Math.random() > .72 ? "square" : "dot"),
        rotation: Math.random() * Math.PI,
        spin: (Math.random() - .5) * 9
      });
    }

    if (preset.ring && !reducedMotion) {
      addRing(point, preset.colors[0], strength, !!preset.rune);
      if (preset.rune) addRing(point, preset.colors[1], strength * .72, true);
      if (presetName === "critical" || presetName === "boss" || presetName === "death") {
        addRing(point, preset.colors[1], strength * .75);
      }
    }
    pulseTarget(options, presetName);
    startLoop();
    return true;
  }

  const SCHOOL_STYLES = {
    "Ombre":    { className: "school-shadow", glyph: "☾" },
    "Temps":    { className: "school-time", glyph: "◷" },
    "Âme":      { className: "school-soul", glyph: "✧" },
    "Réalité":  { className: "school-reality", glyph: "◇" },
    "Création": { className: "school-creation", glyph: "✿" },
    "Axiomance": { className: "school-axiomance", glyph: "✥" },
    "Dissonance": { className: "school-dissonance", glyph: "⟁" }
  };

  function spell(school, targetSelector = "#spellDetail") {
    const target = document.querySelector(targetSelector);
    const style = SCHOOL_STYLES[school];
    if (!target || !style) return false;

    target.querySelector(".codex-spell-overlay")?.remove();
    const overlay = document.createElement("div");
    overlay.className = "codex-spell-overlay " + style.className;
    overlay.setAttribute("aria-hidden", "true");

    const core = document.createElement("i");
    core.className = "codex-spell-core";
    const orbit = document.createElement("i");
    orbit.className = "codex-spell-orbit";
    const ring = document.createElement("i");
    ring.className = "codex-spell-ring";
    const glyph = document.createElement("span");
    glyph.className = "codex-spell-glyph";
    glyph.textContent = style.glyph;
    const sparkA = document.createElement("i");
    sparkA.className = "codex-spell-spark spark-a";
    const sparkB = document.createElement("i");
    sparkB.className = "codex-spell-spark spark-b";

    overlay.append(core, ring, orbit, glyph, sparkA, sparkB);
    target.appendChild(overlay);
    window.setTimeout(() => overlay.remove(), reducedQuery?.matches ? 420 : 1450);
    return true;
  }

  function clear() {
    particles = [];
    rings = [];
    document.querySelectorAll(".codex-spell-overlay").forEach(element => element.remove());
    if (frameHandle) window.cancelAnimationFrame(frameHandle);
    frameHandle = 0;
    lastFrame = 0;
    if (context) context.clearRect(0, 0, width, height);
  }

  if (reducedQuery?.addEventListener) {
    reducedQuery.addEventListener("change", event => {
      reducedMotion = !!event.matches;
      if (reducedMotion) clear();
    });
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clear();
  });

  window.CodexVFX = Object.freeze({
    burst,
    spell,
    clear,
    getStats() {
      reducedMotion = !!reducedQuery?.matches;
      return {
        particleCount: particles.length,
        ringCount: rings.length,
        maxParticles,
        reducedMotion,
        canvasReady: !!canvas
      };
    }
  });
})();
