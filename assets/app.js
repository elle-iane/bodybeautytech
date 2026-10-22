/* Research Journal – Interaktionen */
(function () {
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Mobile Navigation */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* 2. Einblenden + Glitch beim Scrollen */
  var glitchOnce = function (el) {
    if (reduceMotion) return;
    el.classList.remove("is-glitching");
    void el.offsetWidth;
    el.classList.add("is-glitching");
    setTimeout(function () { el.classList.remove("is-glitching"); }, 500);
  };

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        if (e.target.classList.contains("reveal")) e.target.classList.add("is-in");
        if (e.target.hasAttribute("data-glitch")) glitchOnce(e.target);
      });
    }, { threshold: 0.15 });
    document.querySelectorAll(".reveal, [data-glitch]").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-in"); });
  }

  // Glitch zusätzlich ab und zu + beim Hover
  var glitches = document.querySelectorAll("[data-glitch]");
  glitches.forEach(function (el) { el.addEventListener("mouseenter", function () { glitchOnce(el); }); });
  if (!reduceMotion && glitches.length) {
    setInterval(function () { glitchOnce(glitches[Math.floor(Math.random() * glitches.length)]); }, 4200);
  }

  /* 3. Countdown bis zu den Deadlines */
  var daysUntil = function (iso) {
    var now = new Date(); now.setHours(0, 0, 0, 0);
    var target = new Date(iso + "T00:00:00");
    return Math.round((target - now) / 86400000);
  };
  var label = function (d) {
    if (d > 1) return "noch " + d + " Tage";
    if (d === 1) return "morgen!";
    if (d === 0) return "heute!! ✦";
    return "erledigt ✓";
  };
  document.querySelectorAll("[data-deadline]").forEach(function (m) {
    var d = daysUntil(m.getAttribute("data-deadline"));
    var out = m.querySelector("[data-countdown]");
    if (out) out.textContent = "→ " + label(d);
    if (d < 0) { m.classList.remove("is-next"); m.classList.add("is-done"); }
  });
  document.querySelectorAll("[data-countdown-target]").forEach(function (el) {
    el.textContent = label(daysUntil(el.getAttribute("data-countdown-target")));
  });

  /* 4. Log-Filter */
  var chips = document.querySelectorAll(".chip[data-filter]");
  var entries = document.querySelectorAll(".log-entry");
  var empty = document.getElementById("log-empty");
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var f = chip.getAttribute("data-filter");
      chips.forEach(function (c) { c.setAttribute("aria-pressed", c === chip ? "true" : "false"); });
      var shown = 0;
      entries.forEach(function (e) {
        var match = f === "all" || e.getAttribute("data-topic") === f;
        e.hidden = !match;
        if (match) shown++;
      });
      if (empty) empty.hidden = shown !== 0;
    });
  });

  /* 5. Mausform wählen: Normal, Stern, Herz, Blume */
  var cBtn = document.querySelector('[data-fx="cursor"]');
  var shapes = [
    { id: "normal", label: "Normal", icon: "➜" },
    { id: "star", label: "Stern", icon: "★" },
    { id: "heart", label: "Herz", icon: "♥" },
    { id: "flower", label: "Blume", icon: "✿" }
  ];
  var setCursor = function (id) {
    shapes.forEach(function (sh) { document.body.classList.remove("cur-" + sh.id); });
    var cur = shapes.filter(function (sh) { return sh.id === id; })[0] || shapes[0];
    if (cur.id !== "normal") document.body.classList.add("cur-" + cur.id);
    if (cBtn) {
      cBtn.innerHTML = cur.icon + " <span>Maus: " + cur.label + "</span>";
      cBtn.classList.toggle("is-set", cur.id !== "normal");
      cBtn.setAttribute("aria-label", "Mausform: " + cur.label + ". Klicken für die nächste Form.");
    }
    try { localStorage.setItem("cursorShape", cur.id); } catch (e) {}
  };
  if (cBtn) {
    var savedShape = "normal";
    try { savedShape = localStorage.getItem("cursorShape") || "normal"; } catch (e) {}
    setCursor(savedShape);
    cBtn.addEventListener("click", function () {
      var cur = "normal";
      shapes.forEach(function (sh) { if (document.body.classList.contains("cur-" + sh.id)) cur = sh.id; });
      var idx = shapes.map(function (sh) { return sh.id; }).indexOf(cur);
      setCursor(shapes[(idx + 1) % shapes.length].id);
    });
  }

  /* 6. Glitzer-Spur hinter der Maus, optional */
  var gBtn = document.querySelector('[data-fx="glitter"]');
  var glitterOn = false, canvas = null, ctx = null, parts = [], raf = null, dpr = 1;
  var gColors = ["#FF3D8A", "#C4F135", "#B8A5FF", "#FFFFFF", "#FFD6E8"];
  var sizeCanvas = function () {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  var star = function (x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath();
    for (var i = 0; i < 4; i++) {
      ctx.lineTo(0, -r); ctx.lineTo(r * 0.22, -r * 0.22);
      ctx.rotate(Math.PI / 2);
    }
    ctx.closePath(); ctx.fill(); ctx.restore();
  };
  // Auch im Stillstand funkelt es leise rund um die Maus
  var mx = -1, my = -1, inside = false, frame = 0;
  var idleColors = ["#FF3D8A", "#FF3D8A", "#B8A5FF", "#9BD10F", "#FFD6E8"];
  var idleSparkle = function () {
    var a = Math.random() * 6.283, d = 8 + Math.random() * 16;
    parts.push({
      x: mx + Math.cos(a) * d, y: my + Math.sin(a) * d,
      vx: (Math.random() - 0.5) * 0.3, vy: -0.15 - Math.random() * 0.35,
      r: 4 + Math.random() * 6, rot: Math.random() * 3, vr: (Math.random() - 0.5) * 0.08,
      life: 40 + Math.random() * 35, max: 75, g: 0, twinkle: true,
      c: idleColors[(Math.random() * idleColors.length) | 0], dot: Math.random() < 0.25
    });
  };
  var tick = function () {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    frame++;
    if (glitterOn && inside && frame % 4 === 0) idleSparkle();
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.life -= 1; p.x += p.vx; p.y += p.vy; p.vy += (p.g === undefined ? 0.06 : p.g); p.rot += p.vr;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      var alpha = Math.min(1, p.life / 25), r = p.r;
      if (p.twinkle) { var k = 0.55 + 0.45 * Math.sin(p.life * 0.35); alpha *= k; r *= 0.7 + 0.3 * k; }
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.c;
      if (p.dot) { ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.35, 0, 6.283); ctx.fill(); }
      else star(p.x, p.y, r, p.rot);
    }
    ctx.globalAlpha = 1;
    raf = parts.length || glitterOn ? requestAnimationFrame(tick) : null;
  };
  var onMove = function (e) {
    mx = e.clientX; my = e.clientY; inside = true;
    for (var i = 0; i < 2; i++) {
      parts.push({
        x: e.clientX + (Math.random() - 0.5) * 8, y: e.clientY + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 1.6, vy: Math.random() * 0.6 - 0.8,
        r: 3 + Math.random() * 6, rot: Math.random() * 3, vr: (Math.random() - 0.5) * 0.2,
        life: 35 + Math.random() * 30, c: gColors[(Math.random() * gColors.length) | 0], dot: Math.random() < 0.35
      });
    }
    if (parts.length > 260) parts.splice(0, parts.length - 260);
    if (!raf) raf = requestAnimationFrame(tick);
  };
  var setGlitter = function (on) {
    glitterOn = on;
    if (gBtn) gBtn.setAttribute("aria-pressed", on ? "true" : "false");
    save("glitter", on);
    if (on) {
      if (!canvas) {
        canvas = document.createElement("canvas");
        canvas.className = "glitter-canvas"; canvas.setAttribute("aria-hidden", "true");
        document.body.appendChild(canvas); ctx = canvas.getContext("2d");
        window.addEventListener("resize", sizeCanvas);
      }
      sizeCanvas();
      window.addEventListener("mousemove", onMove);
      if (!raf) raf = requestAnimationFrame(tick);
    } else {
      window.removeEventListener("mousemove", onMove);
    }
  };
  document.documentElement.addEventListener("mouseleave", function () { inside = false; });
  window.addEventListener("blur", function () { inside = false; });
  if (gBtn) {
    if (reduceMotion) gBtn.hidden = true;
    else {
      setGlitter(load("glitter"));
      gBtn.addEventListener("click", function () { setGlitter(!glitterOn); });
    }
  }

  /* 7. Y2K-Chill-Musik, live im Browser erzeugt (Web Audio, keine Audiodatei) */
  var mBtn = document.querySelector('[data-fx="music"]');
  var AC = window.AudioContext || window.webkitAudioContext;
  var audio = null, playing = false, timer = null, nextTime = 0, step = 0;
  var BPM = 78, STEP = 60 / BPM / 2; // Achtelnoten
  var mtof = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };
  // Fmaj9 – Em7 – Dm9 – Cmaj7 (je 2 Takte), weich und nostalgisch
  var chords = [[53, 57, 60, 64, 67], [52, 55, 59, 62, 66], [50, 53, 57, 60, 64], [48, 52, 55, 59, 62]];
  var arp = [0, 2, 4, 3, 1, 3, 4, 2];

  var buildAudio = function () {
    var ac = new AC();
    var master = ac.createGain(); master.gain.value = 0;
    var lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1800; lp.Q.value = 0.4;
    // kleiner Hall aus generiertem Rauschen
    var len = ac.sampleRate * 2.6, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (var ch = 0; ch < 2; ch++) {
      var d = ir.getChannelData(ch);
      for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4);
    }
    var verb = ac.createConvolver(); verb.buffer = ir;
    var wet = ac.createGain(); wet.gain.value = 0.22;
    lp.connect(master); lp.connect(verb); verb.connect(wet); wet.connect(master);
    master.connect(ac.destination);
    return { ac: ac, master: master, bus: lp };
  };

  var pad = function (notes, t, dur) {
    var a = audio.ac;
    notes.forEach(function (n, k) {
      [-6, 6].forEach(function (det) {
        var o = a.createOscillator(), g = a.createGain();
        o.type = k === 0 ? "sine" : "triangle";
        o.frequency.value = mtof(k === 0 ? n - 12 : n); o.detune.value = det;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(k === 0 ? 0.05 : 0.022, t + 1.2);
        g.gain.setValueAtTime(k === 0 ? 0.05 : 0.022, t + dur - 1);
        g.gain.linearRampToValueAtTime(0, t + dur + 0.3);
        o.connect(g); g.connect(audio.bus); o.start(t); o.stop(t + dur + 0.4);
      });
    });
  };
  var bell = function (n, t, vel) {
    var a = audio.ac, o = a.createOscillator(), o2 = a.createOscillator(), g = a.createGain();
    o.type = "sine"; o.frequency.value = mtof(n);
    o2.type = "sine"; o2.frequency.value = mtof(n) * 2.01;
    var g2 = a.createGain(); g2.gain.value = 0.25;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.06 * vel, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(audio.bus);
    o.start(t); o2.start(t); o.stop(t + 1.2); o2.stop(t + 1.2);
  };
  var kick = function (t) {
    var a = audio.ac, o = a.createOscillator(), g = a.createGain();
    o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
    g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    o.connect(g); g.connect(audio.master); o.start(t); o.stop(t + 0.4);
  };
  var schedule = function () {
    while (nextTime < audio.ac.currentTime + 0.3) {
      var bar = Math.floor(step / 8), inBar = step % 8;
      var chord = chords[Math.floor(bar / 2) % chords.length];
      if (step % 16 === 0) pad(chord, nextTime, STEP * 16);
      if (Math.random() < 0.82 || inBar === 0) bell(chord[arp[inBar]] + 12, nextTime + (inBar % 2 ? STEP * 0.12 : 0), inBar === 0 ? 1 : 0.7);
      if (inBar === 0 || inBar === 5) kick(nextTime);
      nextTime += STEP; step++;
    }
  };

  var setMusic = function (on) {
    if (!AC) return;
    if (on) {
      if (!audio) audio = buildAudio();
      audio.ac.resume();
      var now = audio.ac.currentTime;
      audio.master.gain.cancelScheduledValues(now);
      audio.master.gain.setValueAtTime(audio.master.gain.value, now);
      audio.master.gain.linearRampToValueAtTime(0.8, now + 2);
      if (!playing) { nextTime = now + 0.1; step = 0; timer = setInterval(schedule, 100); schedule(); }
      playing = true;
    } else if (audio && playing) {
      var t = audio.ac.currentTime;
      audio.master.gain.cancelScheduledValues(t);
      audio.master.gain.setValueAtTime(audio.master.gain.value, t);
      audio.master.gain.linearRampToValueAtTime(0, t + 1);
      clearInterval(timer); playing = false;
      setTimeout(function () { if (!playing) audio.ac.suspend(); }, 1200);
    }
    if (mBtn) mBtn.setAttribute("aria-pressed", on ? "true" : "false");
  };
  if (mBtn) {
    if (!AC) mBtn.hidden = true;
    // Browser erlauben Ton erst nach einem Klick, daher startet die Musik nie automatisch
    mBtn.addEventListener("click", function () { setMusic(!playing); });
  }

  /* 8. Klick-Sound: kurzes, helles «Pling» bei jedem Mausklick */
  var kBtn = document.querySelector('[data-fx="click"]');
  var clickOn = true, clickAC = null;
  try { clickOn = localStorage.getItem("clickSound") !== "0"; } catch (e) {}
  var pling = function () {
    if (!AC) return;
    if (!clickAC) clickAC = new AC();
    clickAC.resume();
    var t = clickAC.currentTime, base = 1046.5 * (1 + (Math.random() - 0.5) * 0.06);
    [[base, 0], [base * 1.5, 0.045]].forEach(function (n) {
      var o = clickAC.createOscillator(), g = clickAC.createGain();
      o.type = "sine"; o.frequency.value = n[0];
      g.gain.setValueAtTime(0, t + n[1]);
      g.gain.linearRampToValueAtTime(0.07, t + n[1] + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + n[1] + 0.25);
      o.connect(g); g.connect(clickAC.destination);
      o.start(t + n[1]); o.stop(t + n[1] + 0.3);
    });
  };
  var setClick = function (on) {
    clickOn = on;
    if (kBtn) kBtn.setAttribute("aria-pressed", on ? "true" : "false");
    try { localStorage.setItem("clickSound", on ? "1" : "0"); } catch (e) {}
  };
  if (kBtn) {
    if (!AC) kBtn.hidden = true;
    setClick(clickOn);
    kBtn.addEventListener("click", function () { setClick(!clickOn); });
  }
  document.addEventListener("pointerdown", function (e) {
    if (e.button === 0 && clickOn) pling();
  });

  function save(k, v) { try { localStorage.setItem(k, v ? "1" : "0"); } catch (e) {} }
  function load(k) { try { return localStorage.getItem(k) === "1"; } catch (e) { return false; } }
})();
