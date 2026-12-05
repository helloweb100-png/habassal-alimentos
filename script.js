/* ==========================================================
   HABASSAL · «Cocina de brasas» — comportamiento de la página
   Todo el contenido es visible por defecto; los efectos solo lo mejoran.
   ========================================================== */
"use strict";

// Único lugar donde vive el número de WhatsApp (formato 52 + 10 dígitos).
const WHATSAPP_NUMBER = "529611660807";

(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE = matchMedia("(pointer: fine)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (a, b) => a + Math.random() * (b - a);
  const hasAnime = () => typeof window.anime === "function";

  // El JS arrancó bien: se cancela el respaldo que revela todo a los 5.5 s.
  if (window.__rvt) clearTimeout(window.__rvt);
  if (!RM) root.classList.add("fx");
  const wideMQ = matchMedia("(min-width: 900px)");
  const setWide = () => root.classList.toggle("wide", wideMQ.matches);
  setWide();
  (wideMQ.addEventListener ? wideMQ.addEventListener("change", setWide) : wideMQ.addListener(setWide));

  /* ---------- WhatsApp ---------- */
  const waUrl = (t) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(t)}`;
  function setupWA() {
    if (!WHATSAPP_NUMBER) {
      $$("[data-wa], #wa-float, #wa-bubble, #f-send, .f-note").forEach((e) => (e.hidden = true));
      return;
    }
    $$("[data-wa]").forEach((a) => {
      a.href = waUrl(a.dataset.wa);
      a.target = "_blank";
      a.rel = "noopener";
    });
  }
  setupWA();

  /* ---------- Cargador ---------- */
  function initLoader() {
    const L = $("#loader");
    if (!L) { root.classList.add("ready"); document.body.classList.remove("lock"); return; }
    const pct = $("#ld-pct"), fill = $("#ld-fill");
    const t0 = performance.now();
    let closed = false;
    const set = (v) => {
      pct.textContent = Math.round(v) + "%";
      const h = 140 * v / 100;
      fill.setAttribute("y", String(140 - h));
      fill.setAttribute("height", String(h));
    };
    if (hasAnime()) {
      const o = { v: 0 };
      window.anime({ targets: o, v: 100, duration: 1700, easing: "easeInOutSine", update: () => set(o.v) });
    } else {
      const d = 1700;
      const step = (now) => {
        const k = clamp((now - t0) / d);
        set(100 * (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2));
        if (k < 1 && !closed) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
    const close = () => {
      if (closed) return;
      closed = true;
      set(100);
      L.classList.add("done");
      document.body.classList.remove("lock");
      root.classList.add("ready");
      setTimeout(() => L.remove(), 1200);
    };
    const onLoad = () => setTimeout(close, Math.max(0, 1300 - (performance.now() - t0)));
    if (document.readyState === "complete") onLoad(); else addEventListener("load", onLoad, { once: true });
    setTimeout(close, 2000);
  }
  initLoader();

  /* ---------- Revelado (IntersectionObserver + respaldo por geometría) ---------- */
  const giant = $("#giant");
  if (giant) $$("span", giant).forEach((s, i) => s.style.setProperty("--k", i));
  const revealEls = $$(".rv, .pr, #giant");
  const show = (e) => e.classList.add("in");
  function initReveal() {
    let io = null;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver((es) => {
        es.forEach((en) => { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } });
      }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
      revealEls.forEach((e) => io.observe(e));
    } else revealEls.forEach(show);
    const sweep = () => {
      const h = innerHeight;
      revealEls.forEach((e) => {
        if (e.classList.contains("in")) return;
        if (e.getBoundingClientRect().top < h * 0.96) show(e);
      });
    };
    let tick = false;
    const onS = () => { if (tick) return; tick = true; requestAnimationFrame(() => { tick = false; sweep(); }); };
    addEventListener("scroll", onS, { passive: true });
    addEventListener("resize", onS);
    setTimeout(sweep, 2000);
    setTimeout(sweep, 4000);
    sweep();
  }
  initReveal();

  /* ---------- Textos: letras con parpadeo y palabras del manifiesto ---------- */
  $$("[data-flick]").forEach((el) => {
    const txt = el.textContent;
    el.textContent = "";
    el.setAttribute("aria-label", txt);
    [...txt].forEach((c) => {
      const s = document.createElement("span");
      s.className = "ch";
      s.setAttribute("aria-hidden", "true");
      s.style.setProperty("--fd", (-Math.random() * 3.4).toFixed(2) + "s");
      s.textContent = c === " " ? " " : c;
      el.appendChild(s);
    });
  });

  const mfWords = [];
  (function splitManifest() {
    const h = $("#mf-t");
    if (!h) return;
    const walk = (node, kw) => {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((t) => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.append(" "); return; }
            const s = document.createElement("span");
            s.className = "w" + (kw ? " kw" : "");
            s.textContent = t;
            frag.append(s);
            mfWords.push(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n, kw || n.tagName === "EM");
      });
    };
    walk(h, false);
  })();

  /* ---------- Marquesinas: se duplica el grupo para el bucle infinito ---------- */
  $$(".mq").forEach((mq) => {
    const t = $(".mq-t", mq), g = $(".mq-g", t);
    if (!t || !g) return;
    const c = g.cloneNode(true);
    c.setAttribute("aria-hidden", "true");
    $$("button", c).forEach((b) => b.setAttribute("tabindex", "-1"));
    t.appendChild(c);
    mq.style.setProperty("--dur", mq.dataset.dur || "40s");
    if (!RM) mq.classList.add("run");
  });

  /* ---------- Brasas (canvas) ---------- */
  const animators = [];
  let scrollVel = 0;
  function makeBrasas(canvas, cfg) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const mk = (rgb) => {
      const s = document.createElement("canvas");
      s.width = s.height = 32;
      const g = s.getContext("2d");
      const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      gr.addColorStop(0, `rgba(${rgb},1)`);
      gr.addColorStop(0.35, `rgba(${rgb},.55)`);
      gr.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = gr;
      g.fillRect(0, 0, 32, 32);
      return s;
    };
    const sprites = [mk("255,210,122"), mk("242,106,27"), mk("200,50,30")];
    const b = { visible: true, W: 0, H: 0, mx: -999, my: -999, parts: [] };
    const spawn = (init) => {
      const x = rand(0, b.W);
      return { x0: x, x, y: init ? rand(0, b.H) : b.H + rand(5, 30), vy: rand(24, 78), s: rand(0.8, 3.2), t: rand(0, 20), fr: rand(0.5, 1.7), amp: rand(8, 34) };
    };
    const draw = (dt, vel) => {
      ctx.clearRect(0, 0, b.W, b.H);
      ctx.globalCompositeOperation = "lighter";
      const boost = 1 + Math.min(4, Math.abs(vel) * 0.09);
      b.parts.forEach((p) => {
        if (!RM) {
          p.y -= p.vy * dt * boost;
          p.t += dt;
          const dx = p.x - b.mx, dy = p.y - b.my, d2 = dx * dx + dy * dy;
          if (d2 < 8100) { const d = Math.sqrt(d2) || 1; p.x0 += (dx / d) * (90 - d) * 0.06; }
          p.x = p.x0 + Math.sin(p.t * p.fr + p.s * 3) * p.amp;
          if (p.y < -12) Object.assign(p, spawn(false));
        }
        const age = clamp(1 - p.y / b.H);
        const alpha = (age < 0.08 ? age / 0.08 : age > 0.85 ? (1 - age) / 0.15 : 1) * 0.92;
        ctx.globalAlpha = clamp(alpha);
        const sz = p.s * (1 - age * 0.45) * 6;
        ctx.drawImage(sprites[age < 0.33 ? 0 : age < 0.66 ? 1 : 2], p.x - sz / 2, p.y - sz / 2, sz, sz);
      });
      ctx.globalAlpha = 1;
    };
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      b.W = r.width; b.H = r.height;
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = RM ? 30 : clamp(Math.round(b.W / cfg.perW), cfg.min, cfg.max);
      while (b.parts.length < n) b.parts.push(spawn(true));
      b.parts.length = n;
      if (RM) draw(0, 0);
    };
    b.update = (dt) => { if (b.visible && !document.hidden && b.W) draw(dt, scrollVel); };
    resize();
    addEventListener("resize", resize);
    if ("IntersectionObserver" in window) new IntersectionObserver((es) => { b.visible = es[0].isIntersecting; }, { rootMargin: "100px" }).observe(canvas);
    if (cfg.pointer && FINE && !RM) {
      const host = canvas.parentElement;
      host.addEventListener("pointermove", (e) => { const r = canvas.getBoundingClientRect(); b.mx = e.clientX - r.left; b.my = e.clientY - r.top; });
      host.addEventListener("pointerleave", () => { b.mx = b.my = -999; });
    }
    if (!RM) animators.push(b);
    return b;
  }
  $$("canvas[data-brasas]").forEach((c) => {
    if (c.dataset.brasas === "hero") makeBrasas(c, { perW: 14, min: 45, max: 110, pointer: true });
    else makeBrasas(c, { perW: 28, min: 22, max: 50, pointer: false });
  });

  /* ---------- Anillo 3D del hero ---------- */
  const ringEl = $("#ring");
  const ringCards = $$(".ring-card");
  const ring = { ang: -20, px: 0, py: 0, tx: 0, ty: 0 };
  function renderRing() {
    if (!ringEl) return;
    const ry = ring.ang + ring.px * 12;
    ringEl.style.transform = `rotateX(${-8 - ring.py * 6}deg) rotateY(${ry}deg)`;
    ringCards.forEach((c, i) => {
      const a = (((ry + i * 60) % 360) + 360) % 360;
      const depth = (Math.cos(a * Math.PI / 180) + 1) / 2;
      c.style.setProperty("--dp", depth.toFixed(3));
      c.style.opacity = (0.45 + 0.55 * depth).toFixed(3);
    });
  }
  if (ringEl) {
    renderRing();
    if (FINE && !RM) {
      const hero = $("#inicio");
      hero.addEventListener("pointermove", (e) => { const r = hero.getBoundingClientRect(); ring.tx = (e.clientX - r.left) / r.width - 0.5; ring.ty = (e.clientY - r.top) / r.height - 0.5; });
      hero.addEventListener("pointerleave", () => { ring.tx = ring.ty = 0; });
    }
  }

  /* ---------- Progreso por scroll ([data-scrub] -> --p) ---------- */
  const scrubs = $$("[data-scrub]").map((el) => ({
    el, id: el.id, mode: el.dataset.scrub, need: el.dataset.need || "", k: parseFloat(el.dataset.lerp) || 0.1, cur: null,
  }));
  const P = {};
  function targetOf(s, h) {
    const r = s.el.getBoundingClientRect();
    if (s.mode === "pin") return clamp(-r.top / Math.max(1, r.height - h));
    if (s.mode === "out") return clamp(-r.top / Math.max(1, r.height));
    return clamp((h - r.top) / (h + r.height));
  }
  function updateScrubs(h) {
    scrubs.forEach((s) => {
      if (s.need === "fx" && !root.classList.contains("fx")) return;
      if (s.need === "wide" && !(root.classList.contains("fx") && root.classList.contains("wide"))) return;
      const r = s.el.getBoundingClientRect();
      if (r.bottom < -h * 0.5 || r.top > h * 1.5) { if (s.cur !== null) P[s.id] = s.cur; return; }
      const t = targetOf(s, h);
      s.cur = s.cur === null ? t : lerp(s.cur, t, s.k);
      if (Math.abs(s.cur - t) < 0.0004) s.cur = t;
      s.el.style.setProperty("--p", s.cur.toFixed(4));
      if (s.id) P[s.id] = s.cur;
    });
  }

  /* ---------- Colección: pin horizontal ---------- */
  const panels = $$(".panel");
  const segs = $$(".seg b");
  const railN = $("#rail-n");
  const pinEl = $("#pin");
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => a.map((v, i) => Math.round(lerp(v, b[i], t)));
  const bgs1 = panels.map((p) => hex(p.dataset.bg1 || "#070B14"));
  const bgs2 = panels.map((p) => hex(p.dataset.bg2 || "#F26A1B"));
  function updateColeccion() {
    const p = P.colsec;
    if (p == null || !(root.classList.contains("fx") && root.classList.contains("wide"))) return;
    const n = panels.length, pos = p * (n - 1);
    panels.forEach((pa, i) => {
      const d = clamp(i - pos, -1.5, 1.5);
      pa.style.setProperty("--dist", d.toFixed(3));
      pa.style.setProperty("--a", (1 - Math.min(1, Math.abs(d) * 1.1)).toFixed(3));
    });
    const i0 = Math.min(n - 2, Math.floor(pos)), f = pos - i0;
    pinEl.style.setProperty("--bg1", `rgb(${mix(bgs1[i0], bgs1[i0 + 1], f)})`);
    pinEl.style.setProperty("--bg2", `rgb(${mix(bgs2[i0], bgs2[i0 + 1], f)})`);
    segs.forEach((s, i) => s.style.setProperty("--f", clamp(p * n - i).toFixed(3)));
    const idx = Math.min(n, Math.round(pos) + 1);
    const txt = String(idx).padStart(2, "0") + " / " + String(n).padStart(2, "0");
    if (railN && railN.textContent !== txt) railN.textContent = txt;
  }

  /* ---------- Manifiesto ---------- */
  let mfLast = -1;
  function updateManifiesto() {
    const p = P.manifiesto;
    if (p == null || !mfWords.length || !root.classList.contains("fx")) return;
    const n = mfWords.length, pos = (p / 0.85) * n;
    const key = Math.round(pos * 8);
    if (key === mfLast) return;
    mfLast = key;
    mfWords.forEach((w, i) => {
      const v = clamp(pos - i);
      w.style.opacity = (0.16 + 0.84 * v).toFixed(3);
      if (w.classList.contains("kw")) w.classList.toggle("on", v > 0.95);
    });
  }

  /* ---------- Cómo pedir: camino y chile corredor ---------- */
  const roadFg = $("#road-fg"), runner = $("#runner"), steps = $$(".step");
  let roadLen = 0;
  if (roadFg && roadFg.getTotalLength) {
    roadLen = roadFg.getTotalLength();
    if (!RM) { roadFg.style.strokeDasharray = roadLen; roadFg.style.strokeDashoffset = roadLen; runner.classList.add("on"); }
  }
  function updateRoad() {
    const p = P["como-pedir"];
    if (p == null || !roadLen || RM) return;
    const rp = clamp((p - 0.22) / 0.45);
    roadFg.style.strokeDashoffset = (roadLen * (1 - rp)).toFixed(1);
    const svg = roadFg.ownerSVGElement, rect = svg.getBoundingClientRect();
    const pt = roadFg.getPointAtLength(roadLen * rp), pt2 = roadFg.getPointAtLength(Math.min(roadLen, roadLen * rp + 4));
    const x = pt.x / 1000 * rect.width - 17, y = pt.y / 120 * rect.height - rect.height - 17;
    runner.style.setProperty("--rx", x.toFixed(1) + "px");
    runner.style.setProperty("--ry", y.toFixed(1) + "px");
    runner.style.setProperty("--rr", (Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 90 / Math.PI).toFixed(1) + "deg");
    steps.forEach((s, i) => s.classList.toggle("lit", rp > [0.1, 0.5, 0.92][i]));
  }

  /* ---------- Orbes de la despensa (profundidad) ---------- */
  const orbsSec = $("#ingredientes");
  const orbItems = $$("#orbs li");
  function updateOrbs(h) {
    if (!orbsSec || RM) return;
    const r = orbsSec.getBoundingClientRect();
    if (r.bottom < -100 || r.top > h + 100) return;
    orbItems.forEach((li) => {
      const b = li.getBoundingClientRect();
      const off = (b.top + b.height / 2 - h / 2) / h;
      const w = $(".orb-wrap", li);
      if (w) w.style.setProperty("--oy", (off * -parseFloat(li.dataset.depth || 30)).toFixed(1) + "px");
    });
  }

  /* ---------- Bucle principal ---------- */
  const hdr = $("#hdr"), progressBar = $("#progress"), cinta = $("#cinta");
  let lastY = scrollY, lastDir = 0, sk = 0, lastT = performance.now();
  let menuOpen = false;
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden) { lastT = now; return; }
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    const y = scrollY, dy = y - lastY;
    lastY = y;
    scrollVel = lerp(scrollVel, dy, 0.15);
    const h = innerHeight;

    // Header
    hdr.classList.toggle("scrolled", y > 40);
    if (!menuOpen) {
      if (y > 140 && dy > 4) hdr.classList.add("hide");
      else if (dy < -4 || y <= 140) hdr.classList.remove("hide");
    }
    const maxY = Math.max(1, document.documentElement.scrollHeight - h);
    progressBar.style.transform = `scaleX(${clamp(y / maxY).toFixed(4)})`;

    if (RM) return;
    updateScrubs(h);
    updateColeccion();
    updateManifiesto();
    updateRoad();
    updateOrbs(h);

    // Anillo
    if (ringEl) {
      ring.px = lerp(ring.px, ring.tx, 0.06);
      ring.py = lerp(ring.py, ring.ty, 0.06);
      ring.ang += 8.57 * dt + Math.min(6, Math.abs(scrollVel)) * 0.35;
      renderRing();
    }
    // Cinta: inclinación según velocidad
    if (cinta) {
      sk = lerp(sk, clamp(scrollVel * 0.18, -6, 6), 0.12);
      if (Math.abs(sk) < 0.02) sk = 0;
      cinta.style.setProperty("--sk", sk.toFixed(2) + "deg");
    }
    animators.forEach((a) => a.update(dt));
  }
  requestAnimationFrame(frame);

  /* ---------- Menú móvil ---------- */
  const burger = $("#burger"), menu = $("#menu");
  const setMenu = (o) => {
    menuOpen = o;
    burger.classList.toggle("open", o);
    menu.classList.toggle("open", o);
    burger.setAttribute("aria-expanded", String(o));
    burger.setAttribute("aria-label", o ? "Cerrar menú" : "Abrir menú");
    menu.setAttribute("aria-hidden", String(!o));
    document.body.classList.toggle("lock", o);
    if (o) hdr.classList.remove("hide");
  };
  burger.addEventListener("click", () => setMenu(!menuOpen));
  $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && menuOpen) setMenu(false); });

  /* ---------- Spotlight del puntero y botones magnéticos ---------- */
  if (FINE && !RM) {
    document.addEventListener("pointermove", (e) => {
      const s = e.target.closest && e.target.closest("[data-spot]");
      if (!s) return;
      const r = s.getBoundingClientRect();
      s.style.setProperty("--mx", e.clientX - r.left + "px");
      s.style.setProperty("--my", e.clientY - r.top + "px");
    }, { passive: true });
    $$(".btn-p").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.setProperty("--tx", clamp((e.clientX - r.left - r.width / 2) * 0.15, -8, 8).toFixed(1) + "px");
        b.style.setProperty("--ty", clamp((e.clientY - r.top - r.height / 2) * 0.25, -8, 8).toFixed(1) + "px");
      });
      b.addEventListener("pointerleave", () => { b.style.setProperty("--tx", "0px"); b.style.setProperty("--ty", "0px"); });
    });
    $$(".flyer").forEach((f) => {
      f.addEventListener("pointermove", (e) => {
        const r = f.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        f.style.setProperty("--rx", (-y * 16).toFixed(2) + "deg");
        f.style.setProperty("--ry", (x * 16).toFixed(2) + "deg");
        f.style.setProperty("--gx", ((x + 0.5) * 100).toFixed(1) + "%");
        f.style.setProperty("--gy", ((y + 0.5) * 100).toFixed(1) + "%");
        f.style.setProperty("--go", "1");
      });
      f.addEventListener("pointerleave", () => { f.style.setProperty("--rx", "0deg"); f.style.setProperty("--ry", "0deg"); f.style.setProperty("--go", "0"); });
    });
  }

  /* ---------- Entradas con anime.js (con respaldo ya visible por CSS) ---------- */
  function onceVisible(el, fn) {
    if (!el) return;
    if (!("IntersectionObserver" in window)) { fn(); return; }
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { io.disconnect(); fn(); } }, { threshold: 0.2 });
    io.observe(el);
    setTimeout(() => { const r = el.getBoundingClientRect(); if (r.top < innerHeight * 0.9 && r.bottom > 0) { io.disconnect(); fn(); } }, 2200);
  }
  let sealsDone = false, orbsDone = false, donde = false;
  onceVisible($("#seals"), () => {
    if (sealsDone) return; sealsDone = true;
    if (hasAnime() && !RM) window.anime({ targets: "#seals .seal-c", rotate: [-90, 0], scale: [0.6, 1], opacity: [0, 1], delay: window.anime.stagger(140), duration: 1100, easing: "easeOutBack" });
  });
  onceVisible($("#orbs"), () => {
    if (orbsDone) return; orbsDone = true;
    if (hasAnime() && !RM) window.anime({ targets: "#orbs .orb-pop", scale: [0.5, 1], opacity: [0, 1], delay: window.anime.stagger(80), duration: 1200, easing: "easeOutElastic(1,.7)" });
  });
  onceVisible($("#donde-comprar"), () => {
    if (donde) return; donde = true;
    const c = $("#const"); if (c) c.classList.add("drawn");
    const num = $("#count10");
    if (num && hasAnime() && !RM) {
      const o = { v: 0 };
      num.textContent = "0";
      window.anime({ targets: o, v: 15, duration: 1800, easing: "easeOutCubic", update: () => { num.textContent = String(Math.round(o.v)); }, complete: () => { num.textContent = "15"; } });
    }
  });
  // Respaldo: las líneas de la constelación nunca se quedan sin trazar.
  setTimeout(() => { const c = $("#const"); if (c) { const r = c.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) c.classList.add("drawn"); } }, 2500);
  addEventListener("scroll", () => { const c = $("#const"); if (c && !c.classList.contains("drawn")) { const r = c.getBoundingClientRect(); if (r.top < innerHeight * 0.85) c.classList.add("drawn"); } }, { passive: true });

  /* ---------- Golden Milk: té / leche ---------- */
  const cup = $("#cup");
  $$(".tabs button").forEach((b) => b.addEventListener("click", () => {
    const m = b.dataset.mode;
    $$(".tabs button").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
    cup.dataset.mode = m;
    $("#m-te").hidden = m !== "te";
    $("#m-leche").hidden = m !== "leche";
  }));

  /* ---------- Maridaje ---------- */
  const marList = $("#mar-list");
  const marItems = $$(".mar-item");
  function marSelect(i, manual) {
    marItems.forEach((b, k) => { b.classList.toggle("on", k === i); b.setAttribute("aria-selected", String(k === i)); });
    const b = marItems[i];
    const img = $("#mar-img");
    img.src = b.dataset.img; img.alt = b.dataset.alt;
    $("#mar-prod").textContent = b.dataset.prod;
    $("#mar-phrase").textContent = b.dataset.phrase;
    const cta = $("#mar-cta");
    cta.dataset.wa = b.dataset.wa;
    if (WHATSAPP_NUMBER) cta.href = waUrl(b.dataset.wa);
    const body = $("#mar-body");
    body.style.animation = "none"; void body.offsetWidth; body.style.animation = "";
    if (manual) marList.classList.add("manual");
    if (!manual) b.scrollIntoView && marList.scrollWidth > marList.clientWidth && marList.scrollTo({ left: b.offsetLeft - 16, behavior: "smooth" });
  }
  marItems.forEach((b, i) => {
    b.addEventListener("click", () => marSelect(i, true));
    $(".bar", b).addEventListener("animationend", () => { if (!marList.classList.contains("manual")) marSelect((i + 1) % marItems.length, false); });
  });
  const marGrid = $("#mar");
  ["mouseenter", "focusin"].forEach((ev) => marGrid.addEventListener(ev, () => marList.classList.add("paused")));
  ["mouseleave", "focusout"].forEach((ev) => marGrid.addEventListener(ev, () => marList.classList.remove("paused")));

  /* ---------- Galería + lightbox (FLIP) ---------- */
  const lb = $("#lb"), lbImg = $("#lb-img");
  const gal = $$("#galeria .mq-g:first-child .g-card").map((c) => ({ src: $("img", c).src, alt: $("img", c).alt }));
  const galAll = $$("#galeria .g-rows .mq").map((m) => $$(".mq-g:first-child .g-card", m)).flat();
  const galOrder = galAll.map((c) => parseInt(c.dataset.i, 10));
  const galSrc = {};
  galAll.forEach((c) => { galSrc[c.dataset.i] = { src: $("img", c).src, alt: $("img", c).alt }; });
  let lbIdx = 0;
  async function openLB(i, from) {
    if (!lb || !lb.showModal) return;
    lbIdx = galOrder.indexOf(i);
    const d = galSrc[i];
    lbImg.src = d.src; lbImg.alt = d.alt;
    if (!lb.open) lb.showModal();
    try { await lbImg.decode(); } catch (e) { /* sigue igual */ }
    if (from && lbImg.animate && !RM) {
      const a = from.getBoundingClientRect(), b = lbImg.getBoundingClientRect();
      if (b.width && b.height) {
        lbImg.animate([
          { transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})`, borderRadius: "20px" },
          { transform: "none", borderRadius: "12px" },
        ], { duration: 520, easing: "cubic-bezier(.2,.8,.2,1)" });
      }
    }
  }
  const lbStep = (dir) => { lbIdx = (lbIdx + dir + galOrder.length) % galOrder.length; const i = galOrder[lbIdx]; lbImg.src = galSrc[i].src; lbImg.alt = galSrc[i].alt; if (lbImg.animate && !RM) lbImg.animate([{ opacity: 0, transform: `translateX(${dir * 30}px)` }, { opacity: 1, transform: "none" }], { duration: 350, easing: "ease-out" }); };
  $$("#galeria .g-card").forEach((c) => c.addEventListener("click", () => openLB(parseInt(c.dataset.i, 10), $("img", c))));
  if (lb) {
    $("#lb-x").addEventListener("click", () => lb.close());
    $("#lb-prev").addEventListener("click", (e) => { e.stopPropagation(); lbStep(-1); });
    $("#lb-next").addEventListener("click", (e) => { e.stopPropagation(); lbStep(1); });
    lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
    lb.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") lbStep(-1); if (e.key === "ArrowRight") lbStep(1); });
  }
  void gal;

  /* ---------- Formulario → WhatsApp ---------- */
  const form = $("#form");
  const nameIn = $("#f-nombre"), nameErr = $("#e-nombre");
  const checkName = () => {
    const bad = nameIn.value.trim().length < 2;
    nameIn.classList.toggle("bad", bad);
    nameErr.textContent = bad ? "Cuéntanos tu nombre para saber con quién hablamos." : "";
    nameIn.setAttribute("aria-invalid", String(bad));
    return !bad;
  };
  nameIn.addEventListener("blur", checkName);
  nameIn.addEventListener("input", () => { if (nameIn.classList.contains("bad")) checkName(); });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!WHATSAPP_NUMBER) return;
    if (!checkName()) { nameIn.focus(); return; }
    const ints = $$("input[name=int]:checked", form).map((i) => i.value);
    const zona = $("#f-zona").value.trim();
    const msg = $("#f-msg").value.trim();
    let t = `Hola Habassal, soy ${nameIn.value.trim()}.`;
    t += ints.length ? ` Me interesa: ${ints.join(", ")}.` : " Me gustaría más información.";
    if (zona) t += ` Zona: ${zona}.`;
    if (msg) t += ` ${msg}`;
    const w = window.open(waUrl(t), "_blank", "noopener");
    if (!w) location.href = waUrl(t);
  });

  /* ---------- Botón flotante: burbuja periódica ---------- */
  const bubble = $("#wa-bubble");
  if (bubble && WHATSAPP_NUMBER) {
    const pop = () => { bubble.classList.add("show"); setTimeout(() => bubble.classList.remove("show"), 5000); };
    setTimeout(() => { pop(); setInterval(pop, 25000); }, 6000);
  }
})();
