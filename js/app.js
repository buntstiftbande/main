/* Buntstiftbande – Hero-Animationen (GSAP) */
(function () {
  "use strict";
  const svg = document.getElementById("stage");
  const hero = document.getElementById("hero");
  const NAMES = ["pofi", "apa", "bugi", "mompi", "wurum"];
  const LABELS = { pofi: "Pofi", apa: "Apa", bugi: "Bugi", mompi: "Mompi", wurum: "Wurum" };
  const TIPS = { pofi: [771.5, 442.9], apa: [867.0, 346.9], bugi: [980.6, 369.0], mompi: [1084.7, 334.0], wurum: [1183.1, 349.4] };
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Platzhalter-Links: kein Sprung nach oben
  document.querySelectorAll('.social a[href="#"]').forEach(a => a.addEventListener("click", e => e.preventDefault()));

  if (!window.gsap) return;
  const P = {};
  NAMES.forEach(n => {
    const el = document.getElementById(n);
    P[n] = {
      el,
      breath: el.querySelector(".breath"),
      eyes: el.querySelector(".eyes"),
      eye: el.querySelectorAll(".eye"),
      mouth: el.querySelector(".mouth"),
      laugh: el.querySelector(".laugh"),
      omouth: el.querySelector(".omouth"),
      b: null
    };
  });
  NAMES.forEach(n => {
    const bb = P[n].el.getBBox();
    P[n].b = { x: bb.x, y: bb.y, w: bb.width, h: bb.height, r: bb.x + bb.width, bot: bb.y + bb.height, cx: bb.x + bb.width / 2, cy: bb.y + bb.height / 2 };
  });

  // ---------- Hilfsfunktionen ----------
  function origin(el, x, y) {
    const g = gsap.getProperty(el);
    const keep = { x: g("x"), y: g("y"), rotation: g("rotation"), scaleX: g("scaleX"), scaleY: g("scaleY") };
    gsap.set(el, { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 });
    gsap.set(el, { svgOrigin: x + " " + y, smoothOrigin: false });
    gsap.set(el, keep);
  }
  const rnd = (a, b) => a + Math.random() * (b - a);
  function view() {
    // sichtbarer Bereich der Hero-Fläche in SVG-Einheiten
    const m = svg.getScreenCTM();
    const r = hero.getBoundingClientRect();
    return {
      left: (r.left - m.e) / m.a, right: (r.right - m.e) / m.a,
      top: (r.top - m.f) / m.d, bottom: (r.bottom - m.f) / m.d
    };
  }
  function resetPencil(n) {
    const p = P[n];
    gsap.set(p.el, { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 });
    gsap.set(p.eyes, { x: 0, y: 0 });
    gsap.set(p.eye, { scaleY: 1, scale: 1 });
    gsap.set(p.mouth, { opacity: 1, scale: 1 });
    gsap.set([p.laugh, p.omouth], { opacity: 0, scale: 1 });
  }
  function bottomOrigin(n) { origin(P[n].el, P[n].b.cx, P[n].b.bot); }
  function squash(n, amt) {
    const tl = gsap.timeline();
    tl.add(() => bottomOrigin(n));
    tl.to(P[n].el, { scaleY: 1 - amt, scaleX: 1 + amt * 0.8, duration: 0.08, ease: "power2.out" });
    tl.to(P[n].el, { scaleY: 1, scaleX: 1, duration: 0.55, ease: "elastic.out(1,0.35)" });
    return tl;
  }
  function laughOn(n, tl, at) {
    tl.set(P[n].mouth, { opacity: 0 }, at);
    tl.fromTo(P[n].laugh, { opacity: 1, scale: 0.2, svgOrigin: mouthC(n) }, { scale: 1, duration: 0.18, ease: "back.out(2)" }, at);
  }
  function laughOff(n, tl, at) {
    tl.set(P[n].laugh, { opacity: 0 }, at);
    tl.set(P[n].mouth, { opacity: 1 }, at);
  }
  function mouthC(n) { const bb = P[n].mouth.getBBox(); return (bb.x + bb.width / 2) + " " + (bb.y + bb.height / 2); }

  // ---------- Zustand ----------
  const busy = new Set();
  let pendingBugi = false;
  function finish(names) {
    names.forEach(n => { busy.delete(n); resetPencil(n); });
    if (pendingBugi && busy.size === 0) { pendingBugi = false; setTimeout(() => trigger("bugi"), 250); }
  }
  function trigger(n) {
    if (reduce) { gentle(n); return; }
    if (n === "bugi") {
      if (busy.size > 0) { pendingBugi = true; return; }
      NAMES.forEach(x => busy.add(x));
      NAMES.forEach(x => { gsap.killTweensOf([P[x].eyes, P[x].mouth]); resetPencil(x); });
      const tl = actBugi();
      tl.eventCallback("onComplete", () => finish(NAMES));
      return;
    }
    if (busy.has(n)) return;
    busy.add(n);
    gsap.killTweensOf([P[n].eyes, P[n].mouth]);
    resetPencil(n);
    const tl = ACTS[n]();
    tl.eventCallback("onComplete", () => finish([n]));
  }
  // Bewegung reduziert: nur freundliches Lächeln
  function gentle(n) {
    const p = P[n];
    gsap.timeline().to(p.mouth, { scale: 1.25, svgOrigin: mouthC(n), duration: 0.3 }).to(p.mouth, { scale: 1, duration: 0.3, delay: 0.8 });
  }

  // ---------- POFI: Rakete ----------
  function actPofi() {
    const n = "pofi", p = P[n], b = p.b, v = view();
    const up = b.bot - v.top + 80;
    const leftStart = v.left - b.r - 80;
    const tl = gsap.timeline();
    bottomOrigin(n);
    tl.to(p.eyes, { y: 2, duration: 0.1 });
    tl.to(p.el, { x: 2.5, duration: 0.035, repeat: 11, yoyo: true, ease: "none" });
    tl.set(p.el, { x: 0 });
    tl.to(p.el, { scaleY: 0.8, scaleX: 1.12, duration: 0.2, ease: "power2.out" });
    // Rauch
    const smoke = document.getElementById("smoke");
    const sc = smoke.querySelectorAll("circle");
    tl.set(smoke, { opacity: 1 }, ">");
    tl.set(sc, { attr: { cx: b.cx, cy: b.bot - 6 }, scale: 0.2, opacity: 1, x: 0, y: 0, svgOrigin: b.cx + " " + (b.bot - 6) }, "<");
    tl.to(sc, { scale: 1.6, opacity: 0, x: i => [-45, 45, 0][i], y: i => [-5, -5, 12][i], duration: 0.7, ease: "power2.out", stagger: 0.03 }, "<");
    tl.to(p.el, { y: -up, scaleY: 1.2, scaleX: 0.88, duration: 0.5, ease: "power3.in" }, "<");
    tl.set(smoke, { opacity: 0 }, ">+0.3");
    // von links reinhüpfen
    tl.set(p.el, { x: leftStart, y: 0, scaleX: 1, scaleY: 1, rotation: 0 });
    tl.set(p.eyes, { x: 3, y: 0 });
    const hops = [[150, 0.46], [85, 0.38], [35, 0.3]];
    const total = hops.reduce((s, h) => s + h[1], 0);
    tl.addLabel("hop", "+=0.35");
    tl.to(p.el, { x: 0, duration: total, ease: "none" }, "hop");
    tl.to(p.el, { rotation: 8, duration: total * 0.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, "hop");
    let t = 0;
    hops.forEach(([h, d]) => {
      tl.to(p.el, { y: -h, duration: d / 2, ease: "power2.out" }, "hop+=" + t);
      tl.to(p.el, { y: 0, duration: d / 2, ease: "power2.in" }, "hop+=" + (t + d / 2));
      t += d;
    });
    tl.add(squash(n, 0.2), "hop+=" + total);
    tl.to(p.mouth, { scale: 1.25, svgOrigin: mouthC(n), duration: 0.25 }, "<");
    tl.to(p.mouth, { scale: 1, duration: 0.3 }, ">+0.7");
    tl.to(p.eyes, { x: 0, duration: 0.3 }, "<");
    return tl;
  }

  // ---------- APA: Welle ----------
  function wavePath(points) { return "M" + points.map(q => q[0].toFixed(1) + " " + q[1].toFixed(1)).join("L"); }
  function actApa() {
    const n = "apa", p = P[n], b = p.b, v = view();
    const tip = TIPS.apa;
    const l1 = document.getElementById("apaLine1"), l2 = document.getElementById("apaLine2");
    // Linie 1: von der Mine nach oben aus dem Bild
    const topY = v.top - b.h - 80;
    const pts = [];
    for (let y = tip[1]; y >= topY; y -= 5) {
      const d = tip[1] - y;
      const amp = Math.min(1, d / 160) * 42;
      pts.push([tip[0] + amp * Math.sin(d / 60), y]);
    }
    l1.setAttribute("d", wavePath(pts));
    const len1 = l1.getTotalLength();
    // Linie 2: von oben zurück auf den Platz
    const startX = b.cx + 70, startY = v.top - b.h - 60, endX = b.cx, endY = b.bot;
    const pts2 = [];
    for (let i = 0; i <= 120; i++) {
      const s = i / 120;
      pts2.push([startX + (endX - startX) * s + 46 * Math.sin(s * Math.PI * 3) * (1 - s), startY + (endY - startY) * s]);
    }
    l2.setAttribute("d", wavePath(pts2));
    const len2 = l2.getTotalLength();
    gsap.set(l1, { opacity: 1, strokeDasharray: len1, strokeDashoffset: len1 });
    gsap.set(l2, { opacity: 1, strokeDasharray: len2, strokeDashoffset: len2 });

    const tl = gsap.timeline();
    bottomOrigin(n);
    tl.to(p.eyes, { y: -3, duration: 0.2 });
    tl.to(p.el, { scaleY: 0.9, scaleX: 1.05, duration: 0.18 }, "<");
    tl.to(p.el, { scaleY: 1, scaleX: 1, duration: 0.12 });
    tl.add(() => origin(p.el, tip[0], tip[1]));
    const pr = { t: 0 };
    tl.to(pr, {
      t: 1, duration: Math.max(1.1, len1 / 750), ease: "power1.in",
      onUpdate() {
        const d = pr.t * len1;
        const a = l1.getPointAtLength(d), c = l1.getPointAtLength(Math.min(len1, d + 3));
        const ang = Math.atan2(c.y - a.y, c.x - a.x) * 180 / Math.PI + 90;
        gsap.set(p.el, { x: a.x - tip[0], y: a.y - tip[1], rotation: ang });
        l1.style.strokeDashoffset = len1 - d;
      }
    });
    tl.add(() => origin(p.el, b.cx, b.bot), "+=0.35");
    const pr2 = { t: 0 };
    tl.to(pr2, {
      t: 1, duration: Math.max(1.1, len2 / 700), ease: "sine.inOut",
      onUpdate() {
        const d = pr2.t * len2;
        const a = l2.getPointAtLength(d), c = l2.getPointAtLength(Math.min(len2, d + 3));
        let ang = Math.atan2(c.y - a.y, c.x - a.x) * 180 / Math.PI - 90;
        ang = Math.max(-22, Math.min(22, ang * 0.6));
        gsap.set(p.el, { x: a.x - endX, y: a.y - endY, rotation: ang * (1 - pr2.t * pr2.t) });
        l2.style.strokeDashoffset = len2 - d;
      }
    });
    tl.add(squash(n, 0.15));
    tl.to(p.mouth, { scale: 1.2, svgOrigin: mouthC(n), duration: 0.25 }, "<");
    // Linien ausradieren
    tl.to(l1, { strokeDashoffset: -len1, duration: 0.7, ease: "power1.inOut" }, ">+0.2");
    tl.to(l2, { strokeDashoffset: len2, duration: 0.7, ease: "power1.inOut" }, "<");
    tl.set([l1, l2], { opacity: 0 });
    tl.to(p.mouth, { scale: 1, duration: 0.3 }, "<");
    return tl;
  }

  // ---------- BUGI: Lachwelle ----------
  function actBugi() {
    const tl = gsap.timeline();
    const { pofi, apa, bugi, mompi, wurum } = P;
    // Winkel, damit Apa und Mompi auf Pofi und Wurum liegen bleiben
    const aApa = 90 - Math.atan2(pofi.b.w, apa.b.x - pofi.b.x) * 180 / Math.PI;
    const aMom = 90 - Math.atan2(wurum.b.w, wurum.b.r - mompi.b.r) * 180 / Math.PI;
    origin(pofi.el, pofi.b.x, pofi.b.bot);
    origin(apa.el, apa.b.x, apa.b.bot);
    origin(mompi.el, mompi.b.r, mompi.b.bot);
    origin(wurum.el, wurum.b.r, wurum.b.bot);
    origin(bugi.el, bugi.b.cx, bugi.b.bot);
    // 1. Kichern
    laughOn("bugi", tl, 0);
    tl.to(bugi.el, { rotation: 3, duration: 0.06, repeat: 9, yoyo: true, ease: "sine.inOut" }, 0);
    tl.set(bugi.el, { rotation: 0 });
    // 2. Lachwelle
    tl.addLabel("wave");
    ["pofi", "apa", "mompi", "wurum"].forEach(n => tl.to(P[n].eye, { scale: 1.35, transformOrigin: "50% 50%", duration: 0.12 }, "wave"));
    tl.to(apa.el, { rotation: -aApa, duration: 0.75, ease: "bounce.out" }, "wave");
    tl.to(mompi.el, { rotation: aMom, duration: 0.75, ease: "bounce.out" }, "wave");
    tl.to(pofi.el, { rotation: -90, duration: 0.55, ease: "bounce.out" }, "wave+=0.08");
    tl.to(wurum.el, { rotation: 90, duration: 0.55, ease: "bounce.out" }, "wave+=0.08");
    laughOff("bugi", tl, "wave+=0.5");
    tl.set(bugi.omouth, { opacity: 1 }, "wave+=0.5");
    tl.set(bugi.mouth, { opacity: 0 }, "wave+=0.5");
    // 3. Stille: Bugi schaut sich um
    tl.addLabel("look", "wave+=0.9");
    tl.to(bugi.eyes, { x: -4, duration: 0.18 }, "look");
    tl.to(bugi.eyes, { x: 4, duration: 0.25 }, "look+=0.45");
    tl.to(bugi.eyes, { x: 0, duration: 0.18 }, "look+=0.95");
    // 4. Alle lachen
    tl.addLabel("laugh", "look+=1.2");
    tl.set(bugi.omouth, { opacity: 0 }, "laugh");
    NAMES.forEach(n => laughOn(n, tl, "laugh"));
    ["pofi", "wurum", "apa", "mompi"].forEach(n => {
      tl.to(P[n].eye, { scale: 1, duration: 0.1 }, "laugh");
      tl.to(P[n].el, { rotation: "+=2.5", duration: 0.07, repeat: 11, yoyo: true, ease: "sine.inOut" }, "laugh");
    });
    tl.to(bugi.el, { rotation: 3, duration: 0.07, repeat: 11, yoyo: true, ease: "sine.inOut" }, "laugh");
    // 5. Aufstehen
    tl.addLabel("up", "laugh+=1.0");
    tl.to(apa.el, { rotation: 0, duration: 0.55, ease: "back.out(2.2)" }, "up");
    tl.to(mompi.el, { rotation: 0, duration: 0.55, ease: "back.out(2.2)" }, "up");
    tl.to(pofi.el, { rotation: 0, duration: 0.55, ease: "back.out(2.2)" }, "up+=0.18");
    tl.to(wurum.el, { rotation: 0, duration: 0.55, ease: "back.out(2.2)" }, "up+=0.18");
    tl.set(bugi.el, { rotation: 0 }, "up");
    NAMES.forEach(n => laughOff(n, tl, "up+=0.9"));
    NAMES.forEach(n => tl.to(P[n].mouth, { scale: 1.2, svgOrigin: mouthC(n), duration: 0.2, yoyo: true, repeat: 1, repeatDelay: 0.5 }, "up+=0.9"));
    return tl;
  }

  // ---------- MOMPI: Einschlafen und Blatt ----------
  function actMompi() {
    const n = "mompi", p = P[n], b = p.b, v = view();
    const up = b.bot - v.top + 80;
    const zz = document.querySelectorAll("#fx-front .zz");
    const tl = gsap.timeline();
    // Gähnen
    tl.set(p.mouth, { opacity: 0 });
    tl.fromTo(p.laugh, { opacity: 1, scaleX: 0.5, scaleY: 0.3, svgOrigin: mouthC(n) }, { scaleX: 0.75, scaleY: 1.5, duration: 0.45, ease: "sine.out" });
    tl.to(p.eye, { scaleY: 0.12, transformOrigin: "50% 50%", duration: 0.35 }, "<");
    tl.to(p.laugh, { scaleX: 0.4, scaleY: 0.2, duration: 0.3, delay: 0.3 });
    tl.set(p.laugh, { opacity: 0 });
    tl.set(p.mouth, { opacity: 1 });
    // z z z
    zz.forEach((z, i) => {
      tl.fromTo(z, { attr: { x: b.r + 5 + i * 22, y: b.y + 40 - i * 10 }, opacity: 0, y: 0 },
        { opacity: 1, y: -50 - i * 15, duration: 0.6, ease: "sine.out" }, "-=0.35");
    });
    // Schweben
    tl.addLabel("float", "+=0.1");
    tl.add(() => origin(p.el, b.cx, b.cy), "float");
    tl.to(zz, { opacity: 0, y: "-=40", duration: 0.5 }, "float");
    tl.to(p.el, { y: -up, duration: 2.6, ease: "sine.in" }, "float");
    tl.to(p.el, { x: 16, rotation: 4, duration: 0.65, yoyo: true, repeat: 3, ease: "sine.inOut" }, "float");
    // Blatt fällt zurück
    tl.set(p.el, { x: 0, rotation: 0, y: -up });
    tl.add(() => origin(p.el, b.cx, b.y), ">");
    tl.addLabel("leaf", "+=0.4");
    tl.to(p.el, { y: 0, duration: 2.9, ease: "sine.out" }, "leaf");
    const sway = [[48, -12, 0.6], [-46, 12, 0.6], [36, -9, 0.55], [-22, 6, 0.55], [0, 0, 0.6]];
    let t = 0;
    sway.forEach(([x, r, d]) => { tl.to(p.el, { x, rotation: r, duration: d, ease: "sine.inOut" }, "leaf+=" + t); t += d; });
    tl.add(squash(n, 0.1), "leaf+=2.9");
    // Aufwachen
    tl.to(p.eye, { scaleY: 1, scale: 1.35, duration: 0.08 }, "leaf+=3.0");
    tl.add(() => bottomOrigin(n), "leaf+=3.0");
    tl.to(p.el, { y: -22, duration: 0.15, ease: "power2.out", yoyo: true, repeat: 1 }, "leaf+=3.05");
    tl.to(p.eye, { scale: 1, duration: 0.3 }, "leaf+=3.6");
    return tl;
  }

  // ---------- WURUM: Was ist hinter dem Rand? ----------
  function actWurum() {
    const n = "wurum", p = P[n], b = p.b, v = view();
    const rightDist = v.right - b.x + 80;
    const hangY = v.top - 6 - b.y;
    const tl = gsap.timeline();
    origin(p.el, b.r, b.bot);
    tl.to(p.eyes, { x: 4, duration: 0.2 });
    tl.to(p.el, { rotation: 14, duration: 0.35, ease: "sine.out" });
    tl.to(p.el, { rotation: 0, duration: 0.15 });
    tl.add(() => bottomOrigin(n));
    tl.to(p.el, { scaleY: 0.88, scaleX: 1.06, duration: 0.12 });
    tl.addLabel("jump");
    tl.to(p.el, { scaleY: 1, scaleX: 1, duration: 0.1 }, "jump");
    tl.to(p.el, { x: rightDist, duration: 0.7, ease: "power1.in" }, "jump");
    tl.to(p.el, { y: -150, duration: 0.32, ease: "power2.out" }, "jump");
    tl.to(p.el, { y: 80, duration: 0.38, ease: "power2.in" }, "jump+=0.32");
    tl.to(p.el, { rotation: 35, duration: 0.7, ease: "none" }, "jump");
    // kopfüber von oben
    tl.add(() => origin(p.el, b.cx, b.cy));
    tl.set(p.el, { x: 0, rotation: 180, y: hangY - b.h - 60 });
    tl.set(p.eyes, { x: 0 });
    tl.to(p.el, { y: hangY, duration: 0.65, ease: "back.out(1.8)" }, "+=0.35");
    // kurz hängen, staunen
    tl.to(p.eyes, { x: -3, duration: 0.2 }, "+=0.15");
    tl.to(p.eyes, { x: 3, duration: 0.3 }, "+=0.35");
    tl.to(p.eyes, { x: 0, duration: 0.2 }, "+=0.3");
    tl.to(p.eye, { scale: 1.45, transformOrigin: "50% 50%", duration: 0.12 }, "+=0.1");
    tl.to({}, { duration: 0.45 });
    // Fallen mit anderthalb Drehungen
    tl.addLabel("fall");
    tl.to(p.el, { y: 0, duration: 0.8, ease: "power2.in" }, "fall");
    tl.to(p.el, { rotation: -360, duration: 0.8, ease: "power1.in" }, "fall");
    tl.set(p.el, { rotation: 0 });
    tl.add(squash(n, 0.2));
    tl.to(p.eye, { scale: 1, duration: 0.25 }, "<+0.2");
    tl.to(p.mouth, { scale: 1.25, svgOrigin: mouthC(n), duration: 0.2, yoyo: true, repeat: 1, repeatDelay: 0.5 }, "<");
    return tl;
  }

  const ACTS = { pofi: actPofi, apa: actApa, mompi: actMompi, wurum: actWurum };

  // ---------- Idle ----------
  function startIdle() {
    NAMES.forEach((n, i) => {
      const p = P[n];
      gsap.set(p.breath, { svgOrigin: p.b.cx + " " + p.b.bot });
      gsap.to(p.breath, { scaleY: 1.018, duration: rnd(1.4, 2.0), yoyo: true, repeat: -1, ease: "sine.inOut", delay: i * 0.3 });
      (function blink() {
        gsap.delayedCall(rnd(2.2, 6), () => {
          if (!busy.has(n)) gsap.to(p.eye, { scaleY: 0.1, transformOrigin: "50% 50%", duration: 0.07, yoyo: true, repeat: 1 });
          blink();
        });
      })();
    });
    (function look() {
      gsap.delayedCall(rnd(2.5, 5), () => {
        const i = Math.floor(Math.random() * 4);
        const a = NAMES[i], c = NAMES[i + 1];
        if (!busy.has(a) && !busy.has(c)) {
          const tl = gsap.timeline();
          tl.to(P[a].eyes, { x: 3.5, duration: 0.25 }, 0);
          tl.to(P[c].eyes, { x: -3.5, duration: 0.25 }, 0.15);
          tl.to(P[a].mouth, { scale: 1.22, svgOrigin: mouthC(a), duration: 0.3, ease: "back.out(2)" }, 0.45);
          tl.to(P[c].mouth, { scale: 1.22, svgOrigin: mouthC(c), duration: 0.3, ease: "back.out(2)" }, 0.55);
          tl.to([P[a].eyes, P[c].eyes], { x: 0, duration: 0.3 }, 1.9);
          tl.to([P[a].mouth, P[c].mouth], { scale: 1, duration: 0.3 }, 1.9);
        }
        look();
      });
    })();
  }

  // ---------- Auslöser (unsichtbare Flächen) ----------
  const hits = document.getElementById("hits");
  const NS = "http://www.w3.org/2000/svg";
  NAMES.forEach(n => {
    const b = P[n].b, pad = n === "pofi" ? 22 : 12;
    const r = document.createElementNS(NS, "rect");
    r.setAttribute("x", b.x - pad); r.setAttribute("y", b.y - pad * 2);
    r.setAttribute("width", b.w + pad * 2); r.setAttribute("height", b.h + pad * 2);
    r.setAttribute("rx", 16);
    r.setAttribute("class", "hit");
    r.setAttribute("tabindex", "0");
    r.setAttribute("role", "button");
    r.setAttribute("aria-label", LABELS[n] + " bewegen");
    let timer = null;
    r.addEventListener("pointerenter", e => {
      if (e.pointerType !== "mouse") return;
      timer = setTimeout(() => trigger(n), 150);
    });
    r.addEventListener("pointerleave", () => clearTimeout(timer));
    r.addEventListener("click", () => { clearTimeout(timer); trigger(n); });
    r.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); trigger(n); } });
    hits.appendChild(r);
  });

  // ---------- Intro ----------
  function intro() {
    if (reduce) { startIdle(); return; }
    const tl = gsap.timeline({ onComplete: startIdle });
    NAMES.forEach(n => bottomOrigin(n));
    tl.from(NAMES.map(n => P[n].el), { scaleY: 0, scaleX: 0.6, duration: 0.7, ease: "back.out(2)", stagger: 0.09 });
    tl.from("#wordmark .letter", { y: 40, opacity: 0, duration: 0.5, ease: "back.out(2.5)", stagger: 0.035 }, 0.25);
    tl.from("#stage .claim", { opacity: 0, y: 12, duration: 0.6, ease: "power2.out" }, 0.85);
  }
  const go = () => intro();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go();
})();
