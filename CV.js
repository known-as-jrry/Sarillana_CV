const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = document.documentElement;
let scrollBoost = 0;
const pageReady = new Promise(res => document.addEventListener("pagestart", res, { once: true }));

// ===== F1 CAR (inserted into the loader and the scroll track) =====
function wheel(cx, cy, r) {
  const s = r * 0.55, d = (a) => `M${cx} ${cy} L${(cx + Math.cos(a) * s).toFixed(1)} ${(cy + Math.sin(a) * s).toFixed(1)}`;
  const spokes = [0, 1, 2, 3, 4, 5].map(i => d(i * Math.PI / 3)).join(" ");
  return `<g class="wheel" style="transform-origin:${cx}px ${cy}px">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#15151e"/><circle cx="${cx}" cy="${cy}" r="${r * 0.58}" fill="#d0d0d8"/>
    <path d="${spokes}" stroke="#15151e" stroke-width="2.5"/><circle cx="${cx}" cy="${cy}" r="${r * 0.18}" fill="#e10600"/></g>`;
}
const CAR = `<svg class="car-svg" viewBox="0 0 400 120" xmlns="http://www.w3.org/2000/svg">
  <path class="flame" d="M36 80 L2 72 L16 79 L0 86 L36 84Z" fill="#ffb300"/>
  <rect x="34" y="26" width="32" height="7" fill="#15151e"/><rect x="30" y="22" width="5" height="42" fill="#15151e"/><rect x="50" y="33" width="4" height="34" fill="#15151e"/>
  <path d="M44 84 L48 66 L120 62 L170 50 L215 48 L250 56 L330 68 L384 78 L384 86 L44 92Z" fill="#e10600"/>
  <path d="M110 64 L150 44 L178 40 L184 52 L150 62Z" fill="#b30500"/>
  <path d="M120 76 L250 70 L250 74 L120 80Z" fill="#fff"/>
  <rect x="48" y="88" width="300" height="4" fill="#15151e"/>
  <circle cx="216" cy="45" r="9" fill="#ffd800"/>
  <path d="M198 54 Q212 30 240 56" fill="none" stroke="#fff" stroke-width="4"/>
  <rect x="338" y="90" width="58" height="6" fill="#15151e"/><rect x="390" y="80" width="5" height="18" fill="#15151e"/>
  ${wheel(92, 92, 24)}${wheel(322, 94, 20)}</svg>`;
document.querySelectorAll("[data-car]").forEach(el => { el.innerHTML = CAR; });


// ===== LOADING SCREEN: the car calibrates, lights come on, lights out =====
(function () {
  const loader = document.getElementById("loader");
  const lights = [...document.querySelectorAll("#lights i")];
  const checks = [...document.querySelectorAll("#checks li")];
  const fill = document.getElementById("loader-fill");
  const pct = document.getElementById("loader-pct");
  const title = document.getElementById("loader-title");
  const finish = () => {
    loader.classList.add("done");
    document.body.classList.remove("loading");
    document.dispatchEvent(new Event("pagestart"));
  };
  if (REDUCE) { setTimeout(finish, 400); return; }
  let k = 0;
  function step() {
    if (k < checks.length) {
      checks[k].classList.add("ok"); lights[k].classList.add("on"); k++;
      const p = Math.round(k / checks.length * 100);
      fill.style.width = p + "%"; pct.textContent = p + "%";
      setTimeout(step, 650);
    } else {
      title.textContent = "Lights out!";
      setTimeout(() => {
        lights.forEach(l => l.classList.remove("on"));
        loader.classList.add("go");
        setTimeout(finish, 800);
      }, 600);
    }
  }
  setTimeout(step, 500);
})();


// ===== HEADER, SCROLL CAR, ACTIVE LINK =====
const header = document.querySelector(".header");
const track = document.getElementById("track");
const sections = document.querySelectorAll("section");
const navLinks = document.querySelectorAll(".navbar a");
let lastY = scrollY, stopTimer;

addEventListener("scroll", () => {
  const y = scrollY;
  header.classList.toggle("scrolled", y > 30);
  header.classList.toggle("compact", y > 50);

  const max = root.scrollHeight - innerHeight;
  root.style.setProperty("--p", max > 0 ? Math.min(1, y / max) : 0);
  track.classList.add("moving");
  track.classList.toggle("rev", y < lastY);
  scrollBoost = Math.min(8, scrollBoost + Math.abs(y - lastY) / 10);
  lastY = y;
  clearTimeout(stopTimer);
  stopTimer = setTimeout(() => track.classList.remove("moving"), 160);

  let current = "";
  sections.forEach(s => { if (y >= s.offsetTop - 150 && y < s.offsetTop - 150 + s.offsetHeight) current = s.id; });
  navLinks.forEach(l => l.classList.toggle("active", l.getAttribute("href") === "#" + current));
}, { passive: true });


// ===== MOBILE MENU =====
const menuIcon = document.querySelector("#menu-icon");
const navbar = document.querySelector(".navbar");
menuIcon.addEventListener("click", () => {
  navbar.classList.toggle("active");
  menuIcon.classList.toggle("bx-menu");
  menuIcon.classList.toggle("bx-x");
});
navLinks.forEach(link => link.addEventListener("click", () => {
  navbar.classList.remove("active");
  menuIcon.classList.add("bx-menu");
  menuIcon.classList.remove("bx-x");
}));


// ===== READ MORE =====
const moreBtn = document.querySelector("#morebtn");
const moreText = document.querySelector("#more-txt");
moreBtn.addEventListener("click", () => {
  moreText.classList.toggle("show");
  moreBtn.innerHTML = moreText.classList.contains("show")
    ? 'Read Less <i class="bx bx-chevron-up"></i>'
    : 'Read More <i class="bx bx-chevron-down"></i>';
});


// ===== DARK / LIGHT MODE =====
const themeToggle = document.querySelector("#theme-toggle");
const themeIcon = themeToggle.querySelector("i");
function setTheme(dark) {
  document.body.classList.toggle("dark-mode", dark);
  themeIcon.classList.toggle("bx-sun", dark);
  themeIcon.classList.toggle("bx-moon", !dark);
  themeToggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch {}
}
try { if (localStorage.getItem("theme") === "dark") setTheme(true); } catch {}
themeToggle.addEventListener("click", () => setTheme(!document.body.classList.contains("dark-mode")));


// ===== LETTER ANIMATION =====
function splitLetters(el) {
  let i = 0;
  el.setAttribute("aria-label", el.textContent.trim());
  (function walk(node) {
    [...node.childNodes].forEach(c => {
      if (c.nodeType === 1) { walk(c); return; }
      if (c.nodeType !== 3) return;
      const frag = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(" "); return; }
        const w = document.createElement("span");
        w.className = "w"; w.setAttribute("aria-hidden", "true");
        for (const ch of part) {
          const s = document.createElement("span");
          s.className = "ch"; s.textContent = ch; s.style.setProperty("--i", i++);
          w.append(s);
        }
        frag.append(w);
      });
      c.replaceWith(frag);
    });
  })(el);
}
document.querySelectorAll(".split").forEach(splitLetters);


// ===== REVEAL + LETTER TRIGGERS (start once the loading screen is gone) =====
pageReady.then(() => {
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(e => e.target.classList.toggle("show", e.isIntersecting));
  }, { threshold: 0.15 });
  document.querySelectorAll(".reveal, .reveal-left, .reveal-right").forEach(el => revealObs.observe(el));

  const letterObs = new IntersectionObserver(entries => {
    entries.forEach(e => e.target.classList.toggle("in", e.isIntersecting));
  }, { threshold: 0.3 });
  document.querySelectorAll(".split").forEach(el => letterObs.observe(el));
});


// ===== TYPEWRITER ROLES =====
(function () {
  const el = document.getElementById("typed");
  if (REDUCE) return;
  const roles = ["Web Developer", "IT Student", "Digital Artist", "Problem Solver"];
  let r = 0, c = 0, deleting = false;
  function tick() {
    const word = roles[r];
    c += deleting ? -1 : 1;
    el.textContent = word.slice(0, c);
    let delay = deleting ? 50 : 100;
    if (!deleting && c === word.length) { deleting = true; delay = 1600; }
    else if (deleting && c === 0) { deleting = false; r = (r + 1) % roles.length; delay = 350; }
    setTimeout(tick, delay);
  }
  pageReady.then(() => setTimeout(() => { deleting = true; c = roles[0].length; tick(); }, 1800));
})();


// ===== MODALS =====
const overlays = document.querySelectorAll(".modal-overlay");
function closeModal(o) { o.classList.remove("active"); o.dispatchEvent(new Event("modalclose")); }
document.querySelectorAll("[data-open]").forEach(b =>
  b.addEventListener("click", () => document.getElementById(b.dataset.open).classList.add("active")));
overlays.forEach(o => o.addEventListener("click", e => {
  if (e.target === o || e.target.closest("[data-close]")) closeModal(o);
}));
addEventListener("keydown", e => {
  if (e.key === "Escape") overlays.forEach(o => o.classList.contains("active") && closeModal(o));
});


// ===== PROJECT 1: CALCULATOR =====
(function () {
  const modal = document.getElementById("m-calc");
  const display = document.getElementById("calc-display");
  const hist = document.getElementById("calc-history");
  const gear = document.getElementById("calc-gear");
  const screen = document.getElementById("calc-screen");
  const revBox = document.getElementById("rev-lights");
  const revs = [];
  for (let i = 0; i < 10; i++) { const s = document.createElement("i"); revBox.append(s); revs.push(s); }
  const OPS = "+-*/";

  function dash() {
    const n = display.value === "Error" ? 0 : display.value.length;
    revs.forEach((r, i) => r.classList.toggle("on", i < Math.min(10, n)));
    gear.textContent = n ? "G" + Math.min(8, Math.ceil(n / 2)) : "N";
  }
  function press(v) {
    if (display.value === "Error") display.value = "";
    const last = display.value.slice(-1);
    if (OPS.includes(v) && OPS.includes(last)) display.value = display.value.slice(0, -1);
    else if (OPS.includes(v) && v !== "-" && display.value === "") return;
    display.value += v;
    dash();
  }
  function back() { display.value = display.value === "Error" ? "" : display.value.slice(0, -1); dash(); }
  function clear() { display.value = ""; hist.innerHTML = "&nbsp;"; dash(); }
  function calculate() {
    const expr = display.value;
    if (!expr) return;
    try {
      if (!/^[0-9+\-*/.() ]+$/.test(expr)) throw new Error("Invalid");
      const result = Function('"use strict"; return (' + expr + ')')();
      if (!Number.isFinite(result)) throw new Error("Invalid");
      hist.textContent = expr.replace(/\*/g, "×").replace(/\//g, "÷") + " =";
      display.value = String(Math.round(result * 1e10) / 1e10);
    } catch {
      display.value = "Error";
      screen.classList.add("shake");
      setTimeout(() => screen.classList.remove("shake"), 400);
    }
    dash();
  }
  modal.querySelectorAll(".calculator-buttons button").forEach(b => b.addEventListener("click", () => {
    const { value, action } = b.dataset;
    if (action === "clear") clear();
    else if (action === "back") back();
    else if (action === "calculate") calculate();
    else if (value) press(value);
  }));
  addEventListener("keydown", e => {
    if (!modal.classList.contains("active")) return;
    if (e.key.length === 1 && "0123456789.+-*/".includes(e.key)) { press(e.key); e.preventDefault(); }
    else if (e.key === "Enter" || e.key === "=") { calculate(); e.preventDefault(); }
    else if (e.key === "Backspace") back();
    else if (e.key.toLowerCase() === "c") clear();
  });
})();


// ===== PROJECT 2: LIGHTS OUT REACTION TEST =====
(function () {
  const lights = [...document.querySelectorAll("#rt-lights i")];
  const btn = document.getElementById("rt-btn");
  const timeEl = document.getElementById("rt-time");
  const msg = document.getElementById("rt-msg");
  const bestEl = document.getElementById("rt-best");
  let state = "idle", timers = [], t0 = 0, best = null;
  try { best = parseFloat(localStorage.getItem("f1best")) || null; } catch {}
  if (best) bestEl.textContent = best.toFixed(3) + " s";

  const clearAll = () => { timers.forEach(clearTimeout); timers = []; };
  const lightsOff = () => lights.forEach(l => l.classList.remove("on"));
  function reset() { clearAll(); lightsOff(); state = "idle"; btn.textContent = "Start"; }

  function start() {
    reset();
    state = "seq"; btn.textContent = "Wait for lights out";
    msg.textContent = "Get ready..."; timeEl.textContent = "0.000";
    lights.forEach((l, i) => timers.push(setTimeout(() => l.classList.add("on"), (i + 1) * 700)));
    timers.push(setTimeout(() => {
      lightsOff(); state = "go"; t0 = performance.now(); btn.textContent = "TAP!"; msg.textContent = "GO GO GO!";
    }, 5 * 700 + 600 + Math.random() * 2400));
  }
  btn.addEventListener("click", () => {
    if (state === "idle") start();
    else if (state === "go") {
      const s = (performance.now() - t0) / 1000;
      timeEl.textContent = s.toFixed(3);
      msg.textContent = s < 0.25 ? "Lights-out legend!" : s < 0.35 ? "Race-ready reflexes." : "Back to the simulator.";
      if (!best || s < best) {
        best = s; bestEl.textContent = s.toFixed(3) + " s";
        try { localStorage.setItem("f1best", s); } catch {}
      }
      state = "idle"; btn.textContent = "Race again";
    } else {
      reset(); msg.textContent = "Jump start! 5 second penalty."; btn.textContent = "Try again";
    }
  });
  document.getElementById("m-react").addEventListener("modalclose", () => { reset(); msg.textContent = "Ready when you are."; });
})();


// ===== PROJECT 3: ROCK PAPER SCISSORS =====
(function () {
  const em = { rock: "✊", paper: "✋", scissors: "✌️" };
  const beats = { rock: "scissors", paper: "rock", scissors: "paper" };
  let you = 0, cpu = 0;
  const $ = id => document.getElementById(id);
  function render() {
    $("rps-you").textContent = you; $("rps-cpu").textContent = cpu;
    const youLead = you >= cpu;
    $("row-you").style.order = youLead ? 0 : 1; $("row-cpu").style.order = youLead ? 1 : 0;
    $("row-you").querySelector("b").textContent = youLead ? "P1" : "P2";
    $("row-cpu").querySelector("b").textContent = youLead ? "P2" : "P1";
  }
  document.querySelectorAll("[data-pick]").forEach(b => b.addEventListener("click", () => {
    const p = b.dataset.pick, keys = Object.keys(em), c = keys[Math.floor(Math.random() * 3)];
    $("rps-you-pick").textContent = em[p]; $("rps-cpu-pick").textContent = em[c];
    if (p === c) { you += 12; cpu += 12; $("rps-msg").textContent = "Draw. Both score 12 points."; }
    else if (beats[p] === c) { you += 25; $("rps-msg").textContent = "You win the round! +25 points."; }
    else { cpu += 25; $("rps-msg").textContent = "CPU takes the round. +25 points."; }
    render();
  }));
  $("rps-reset").addEventListener("click", () => {
    you = cpu = 0; render();
    $("rps-you-pick").textContent = $("rps-cpu-pick").textContent = "?"; $("rps-msg").textContent = "Pick your move.";
  });
})();


// ===== PROJECT 4: PIT WALL TASKS (to-do list) =====
(function () {
  const input = document.getElementById("todo-input");
  const list = document.getElementById("todo-list");
  const count = document.getElementById("todo-count");
  let tasks = [];
  try { tasks = JSON.parse(localStorage.getItem("f1tasks")) || []; } catch {}
  const save = () => { try { localStorage.setItem("f1tasks", JSON.stringify(tasks)); } catch {} };

  function render() {
    list.innerHTML = "";
    tasks.forEach((t, i) => {
      const li = document.createElement("li");
      li.className = t.done ? "done" : "";
      const cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = t.done;
      cb.addEventListener("change", () => { t.done = cb.checked; save(); render(); });
      const span = document.createElement("span"); span.textContent = t.text;
      const del = document.createElement("button"); del.textContent = "×"; del.setAttribute("aria-label", "Delete task");
      del.addEventListener("click", () => { tasks.splice(i, 1); save(); render(); });
      li.append(cb, span, del); list.append(li);
    });
    count.textContent = `${tasks.filter(t => t.done).length} of ${tasks.length} done`;
  }
  function add() {
    const text = input.value.trim();
    if (!text) return;
    tasks.push({ text, done: false }); input.value = ""; save(); render();
  }
  document.getElementById("todo-add").addEventListener("click", add);
  input.addEventListener("keydown", e => { if (e.key === "Enter") add(); });
  document.getElementById("todo-clear").addEventListener("click", () => { tasks = tasks.filter(t => !t.done); save(); render(); });
  render();
})();


// ===== CONTACT FORM (opens the visitor's email app) =====
document.getElementById("contact-form").addEventListener("submit", e => {
  e.preventDefault();
  const [name, email, subject, message] = e.target.querySelectorAll("input, textarea");
  const body = `${message.value}\n\n- ${name.value} (${email.value})`;
  location.href = "mailto:jackyjakjak97@gmail.com?subject=" + encodeURIComponent(subject.value) + "&body=" + encodeURIComponent(body);
});


// ===== CURSOR LIGHT + 3D TILT =====
(function () {
  if (REDUCE || matchMedia("(hover: none)").matches) return;
  const glow = document.createElement("div");
  glow.id = "cursor-glow";
  document.body.appendChild(glow);
  let tx = innerWidth / 2, ty = innerHeight / 2, x = tx, y = ty;
  addEventListener("pointermove", e => { tx = e.clientX; ty = e.clientY; });
  (function follow() {
    x += (tx - x) * 0.08; y += (ty - y) * 0.08;
    glow.style.transform = `translate(${x}px, ${y}px)`;
    requestAnimationFrame(follow);
  })();
  document.querySelectorAll(".image-box, .project-card").forEach(el => {
    el.classList.add("tilt");
    el.addEventListener("pointermove", e => {
      const b = el.getBoundingClientRect();
      const px = (e.clientX - b.left) / b.width - 0.5, py = (e.clientY - b.top) / b.height - 0.5;
      el.style.transform = `perspective(800px) rotateY(${px * 8}deg) rotateX(${-py * 8}deg) translateY(-5px)`;
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });
})();


// ===== BACKGROUND: speed streaks + F1 icons =====
(function () {
  const cv = document.getElementById("bg-canvas");
  const ctx = cv.getContext("2d");
  const mouse = { x: -999, y: -999 };
  const streaks = [], icons = [];
  const tracks = [], badges = [];

  // Simplified circuit outlines (control points on a 100x100 grid, smoothed into closed curves)
  function spline(c) {
    const out = [], n = c.length;
    for (let i = 0; i < n; i++) {
      const p0 = c[(i + n - 1) % n], p1 = c[i], p2 = c[(i + 1) % n], p3 = c[(i + 2) % n];
      for (let j = 0; j < 12; j++) {
        const t = j / 12, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    return out;
  }
  const CIRCUITS = [
    ["Monza", [[8,62],[10,30],[26,16],[60,14],[90,20],[94,34],[78,40],[58,44],[46,56],[54,74],[40,88],[18,84]]],
    ["Silverstone", [[14,55],[18,30],[38,18],[58,26],[78,14],[92,30],[84,52],[66,58],[70,78],[48,90],[30,76],[34,62]]],
    ["Spa-Francorchamps", [[8,82],[22,60],[14,36],[34,14],[60,22],[86,10],[92,30],[70,46],[56,66],[40,84],[24,90]]],
    ["Suzuka", [[68,70],[50,52],[32,30],[14,40],[14,62],[30,72],[50,48],[70,30],[88,40],[86,62]]],
    ["Monaco", [[10,70],[14,48],[30,40],[38,24],[58,20],[72,32],[88,30],[92,50],[80,62],[62,58],[54,74],[34,84]]],
    ["Interlagos", [[18,30],[44,18],[72,24],[88,44],[78,62],[56,56],[42,70],[56,86],[30,88],[12,66]]]
  ].map(([n, c]) => ({ n, pts: spline(c) }));

  // Team badges (name + team color, drawn by hand rather than official logos)
  const TEAMS = [
    ["Red Bull Racing", "54,113,198"], ["Ferrari", "232,0,45"], ["Mercedes", "39,244,210"], ["McLaren", "255,128,0"],
    ["Aston Martin", "34,153,113"], ["Alpine", "255,135,188"], ["Williams", "100,196,255"], ["Racing Bulls", "102,146,255"],
    ["Audi", "245,5,55"], ["Haas", "182,186,189"], ["Cadillac", "154,160,166"]
  ];
  let W, H, dark = false;

  const readTheme = () => { dark = document.body.classList.contains("dark-mode"); };
  function rr(x, y, w, h, r) {
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  const line = (a, b, c, d) => { ctx.moveTo(a, b); ctx.lineTo(c, d); };

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    streaks.length = 0; icons.length = 0;
    for (let i = 0; i < Math.round(H / 26); i++) {
      streaks.push({ x: Math.random() * W, y: Math.random() * H, len: 60 + Math.random() * 220, v: 1.5 + Math.random() * 3.5, w: Math.random() < 0.2 ? 2 : 1, red: Math.random() < 0.25 });
    }
    const n = Math.round(W * H / 100000) + 5;
    for (let i = 0; i < n; i++) {
      icons.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
        s: 14 + Math.random() * 9, r: (Math.random() - 0.5) * 0.7, vr: (Math.random() - 0.5) * 0.003, t: i % 5 });
    }
    tracks.length = 0; badges.length = 0;
    const nT = W < 600 ? 2 : W < 1100 ? 3 : 4, off = Math.floor(Math.random() * CIRCUITS.length);
    const slots = [[0.16, 0.24], [0.82, 0.3], [0.22, 0.78], [0.78, 0.8]];
    for (let i = 0; i < nT; i++) {
      tracks.push({ c: CIRCUITS[(off + i) % CIRCUITS.length], x: slots[i][0] * W, y: slots[i][1] * H,
        s: W < 600 ? 170 : 220 + Math.random() * 90, vx: (Math.random() - 0.5) * 0.16, vy: (Math.random() - 0.5) * 0.16,
        p: Math.random(), v: 0.0016 + Math.random() * 0.0012 });
    }
    TEAMS.slice(0, W < 700 ? 6 : TEAMS.length).forEach(([n, rgb]) => {
      badges.push({ n, rgb, x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3, f: 13 + Math.random() * 4 });
    });
    if (REDUCE) frame();
  }

  // 0 tyre, 1 steering wheel, 2 chequered flag, 3 stopwatch, 4 helmet
  function drawIcon(g) {
    const u = g.s;
    ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(g.r); ctx.beginPath();
    switch (g.t) {
      case 0:
        ctx.arc(0, 0, u, 0, 6.283); ctx.moveTo(0.62 * u, 0); ctx.arc(0, 0, 0.62 * u, 0, 6.283);
        ctx.moveTo(0.2 * u, 0); ctx.arc(0, 0, 0.2 * u, 0, 6.283);
        for (let i = 0; i < 5; i++) { const a = i * 1.2566; line(Math.cos(a) * 0.2 * u, Math.sin(a) * 0.2 * u, Math.cos(a) * 0.62 * u, Math.sin(a) * 0.62 * u); }
        break;
      case 1:
        rr(-1.3 * u, -0.7 * u, 2.6 * u, 1.4 * u, 0.5 * u); ctx.rect(-0.45 * u, -0.35 * u, 0.9 * u, 0.5 * u);
        line(-0.6 * u, -1 * u, 0.6 * u, -1 * u); break;
      case 2:
        line(-0.9 * u, -1.1 * u, -0.9 * u, 1.1 * u); ctx.rect(-0.9 * u, -1.1 * u, 1.9 * u, 1.3 * u);
        line(-0.27 * u, -1.1 * u, -0.27 * u, 0.2 * u); line(0.36 * u, -1.1 * u, 0.36 * u, 0.2 * u); line(-0.9 * u, -0.67 * u, 1 * u, -0.67 * u); break;
      case 3:
        ctx.arc(0, 0.15 * u, 0.85 * u, 0, 6.283); ctx.rect(-0.18 * u, -1 * u, 0.36 * u, 0.22 * u);
        line(0, 0.15 * u, 0.4 * u, -0.3 * u); break;
      default:
        ctx.arc(0, 0.1 * u, u, Math.PI, 2 * Math.PI); ctx.lineTo(u, 0.85 * u); ctx.lineTo(-u, 0.85 * u); ctx.closePath();
        ctx.rect(0.1 * u, -0.25 * u, 0.9 * u, 0.45 * u);
    }
    ctx.stroke(); ctx.restore();
  }

  function frame() {
    ctx.clearRect(0, 0, W, H);
    const ink = dark ? "255,255,255" : "21,21,30", red = dark ? "255,45,32" : "225,6,0";
    const boost = REDUCE ? 0 : 1 + scrollBoost;
    scrollBoost *= 0.92;

    for (const s of streaks) {
      s.x -= s.v * boost;
      if (s.x + s.len < 0) { s.x = W + Math.random() * 200; s.y = Math.random() * H; }
      const near = Math.abs(s.y - mouse.y) < 60 ? 0.25 : 0;
      const a = (s.red ? 0.3 : 0.14) + near + Math.min(0.2, scrollBoost * 0.03);
      const g = ctx.createLinearGradient(s.x, 0, s.x + s.len, 0);
      g.addColorStop(0, `rgba(${s.red ? red : ink},${a})`);
      g.addColorStop(1, `rgba(${s.red ? red : ink},0)`);
      ctx.strokeStyle = g; ctx.lineWidth = s.w;
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + s.len, s.y); ctx.stroke();
    }

    for (const k of tracks) {
      k.x += k.vx; k.y += k.vy;
      const m = k.s * 1.2;
      if (k.x < -m) k.x = W + m; if (k.x > W + m) k.x = -m; if (k.y < -m) k.y = H + m; if (k.y > H + m) k.y = -m;
      if (!REDUCE) k.p = (k.p + k.v * boost) % 1;
      const P = k.c.pts, n = P.length, sc = k.s / 100, ox = k.x - 50 * sc, oy = k.y - 50 * sc;
      ctx.beginPath();
      P.forEach((q, i) => i ? ctx.lineTo(ox + q[0] * sc, oy + q[1] * sc) : ctx.moveTo(ox + q[0] * sc, oy + q[1] * sc));
      ctx.closePath();
      ctx.lineJoin = "round";
      ctx.strokeStyle = `rgba(${ink},${dark ? 0.07 : 0.06})`; ctx.lineWidth = 9; ctx.stroke();
      ctx.strokeStyle = `rgba(${ink},${dark ? 0.3 : 0.26})`; ctx.lineWidth = 1.3; ctx.stroke();
      const head = Math.floor(k.p * n);
      for (let j = 0; j < 16; j++) {
        const a = P[(head - j + n) % n], b = P[(head - j - 1 + n * 2) % n];
        ctx.strokeStyle = `rgba(${red},${0.8 * (1 - j / 16)})`; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(ox + a[0] * sc, oy + a[1] * sc); ctx.lineTo(ox + b[0] * sc, oy + b[1] * sc); ctx.stroke();
      }
      const h = P[head];
      ctx.fillStyle = `rgba(${red},0.95)`;
      ctx.beginPath(); ctx.arc(ox + h[0] * sc, oy + h[1] * sc, 3.6, 0, 6.283); ctx.fill();
      ctx.font = "700 11px 'JetBrains Mono', monospace"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
      ctx.fillStyle = `rgba(${ink},0.4)`; ctx.fillText(k.c.n.toUpperCase(), k.x, oy + 100 * sc + 16);
    }

    ctx.lineWidth = 1.5;
    for (const g of icons) {
      const dx = g.x - mouse.x, dy = g.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < 130 && d > 0) { g.x += dx / d * (130 - d) * 0.03; g.y += dy / d * (130 - d) * 0.03; }
      g.x += g.vx; g.y += g.vy; g.r += g.vr;
      if (g.x < -40) g.x = W + 40; if (g.x > W + 40) g.x = -40;
      if (g.y < -40) g.y = H + 40; if (g.y > H + 40) g.y = -40;
      ctx.strokeStyle = `rgba(${g.t % 2 ? red : ink},${g.t % 2 ? 0.4 : 0.3})`;
      drawIcon(g);
    }
    ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.lineWidth = 1.2;
    for (const b of badges) {
      const dx = b.x - mouse.x, dy = b.y - mouse.y, dist = Math.hypot(dx, dy);
      if (dist < 130 && dist > 0) { b.x += dx / dist * (130 - dist) * 0.03; b.y += dy / dist * (130 - dist) * 0.03; }
      b.x += b.vx; b.y += b.vy;
      if (b.x < -180) b.x = W + 20; if (b.x > W + 20) b.x = -180; if (b.y < -40) b.y = H + 20; if (b.y > H + 20) b.y = -40;
      ctx.font = `italic 800 ${b.f}px 'Titillium Web', sans-serif`;
      const label = b.n.toUpperCase(), w = ctx.measureText(label).width + b.f * 1.8, h = b.f * 1.9, sk = h * 0.3;
      ctx.beginPath(); ctx.moveTo(b.x + sk, b.y); ctx.lineTo(b.x + w + sk, b.y); ctx.lineTo(b.x + w, b.y + h); ctx.lineTo(b.x, b.y + h); ctx.closePath();
      ctx.strokeStyle = `rgba(${ink},0.3)`; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(b.x + sk, b.y); ctx.lineTo(b.x + sk + b.f * 0.45, b.y); ctx.lineTo(b.x + b.f * 0.45, b.y + h); ctx.lineTo(b.x, b.y + h); ctx.closePath();
      ctx.fillStyle = `rgba(${b.rgb},0.8)`; ctx.fill();
      ctx.fillStyle = `rgba(${ink},0.4)`; ctx.fillText(label, b.x + b.f * 1.1 + sk / 2, b.y + h / 2 + 1);
    }
    if (!REDUCE) requestAnimationFrame(frame);
  }

  addEventListener("pointermove", e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  addEventListener("pointerup", e => { if (e.pointerType !== "mouse") mouse.x = mouse.y = -999; });
  document.addEventListener("pointerleave", () => { mouse.x = mouse.y = -999; });
  addEventListener("resize", resize);
  new MutationObserver(() => { readTheme(); if (REDUCE) frame(); }).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  readTheme(); resize();
  if (!REDUCE) frame();
})();


// ===== WELCOME CAR: drives in after the loading screen, greets, drives off =====
(function () {
  const w = document.getElementById("welcome");
  if (REDUCE) { w.remove(); return; }
  pageReady.then(() => {
    setTimeout(() => w.classList.add("in"), 200);
    setTimeout(() => w.classList.add("talk"), 1500);
    setTimeout(() => { w.classList.remove("talk"); w.classList.add("out"); }, 5000);
    setTimeout(() => w.remove(), 6400);
  });
})();


// ===== NAVBAR: letters grow as the pointer passes over them =====
(function () {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  document.querySelectorAll(".navbar a").forEach(a => {
    const txt = a.textContent.trim();
    a.setAttribute("aria-label", txt);
    a.textContent = "";
    const letters = [...txt].map(ch => {
      const s = document.createElement("span");
      s.className = "nl"; s.textContent = ch; s.setAttribute("aria-hidden", "true");
      a.append(s);
      return s;
    });
    a.addEventListener("pointermove", e => {
      letters.forEach(s => {
        const r = s.getBoundingClientRect();
        const k = Math.max(0, 1 - Math.abs(e.clientX - (r.left + r.width / 2)) / 70);
        s.style.transform = `scale(${1 + k * 0.9}) translateY(${-k * 3}px)`;
      });
    });
    a.addEventListener("pointerleave", () => letters.forEach(s => { s.style.transform = ""; }));
  });
})();


// ===== CAR BEHIND THE PAGE: real 3D F1 car (Three.js). Tumbles on every axis as you scroll =====
(function () {
  const el = document.getElementById("bg-car");
  if (!el) return;

  // Flat SVG version, only used if Three.js or WebGL is not available
  function legacy() {
    el.classList.add("flat");
    el.innerHTML = `<svg viewBox="0 0 200 400" xmlns="http://www.w3.org/2000/svg">
      <rect x="40" y="10" width="120" height="14" fill="#15151e"/><rect x="36" y="6" width="6" height="26" fill="#15151e"/><rect x="158" y="6" width="6" height="26" fill="#15151e"/>
      <path d="M92 24 L108 24 L112 120 L88 120Z" fill="#e10600"/>
      <path d="M52 98 L90 102 M148 98 L110 102 M54 270 L66 262 M146 270 L134 262" stroke="#15151e" stroke-width="4"/>
      <rect x="26" y="70" width="26" height="56" rx="6" fill="#15151e"/><rect x="148" y="70" width="26" height="56" rx="6" fill="#15151e"/>
      <path d="M70 120 L130 120 L142 250 L136 310 L64 310 L58 250Z" fill="#e10600"/>
      <rect x="97" y="24" width="6" height="190" fill="#fff" opacity="0.9"/>
      <rect x="92" y="215" width="16" height="80" fill="#b30500"/>
      <ellipse cx="100" cy="185" rx="13" ry="22" fill="#15151e"/><circle cx="100" cy="190" r="9" fill="#ffd800"/>
      <path d="M86 170 Q100 150 114 170" fill="none" stroke="#fff" stroke-width="4"/>
      <rect x="20" y="250" width="34" height="72" rx="8" fill="#15151e"/><rect x="146" y="250" width="34" height="72" rx="8" fill="#15151e"/>
      <rect x="96" y="310" width="8" height="28" fill="#15151e"/>
      <rect x="44" y="336" width="112" height="16" fill="#15151e"/><rect x="40" y="330" width="6" height="30" fill="#15151e"/><rect x="154" y="330" width="6" height="30" fill="#15151e"/>
    </svg>`;
    if (REDUCE) return;
    let rot = 0;
    (function tick() {
      rot += (scrollY * 0.18 - rot) * 0.08;
      el.style.transform = `rotate(${rot}deg)`;
      requestAnimationFrame(tick);
    })();
  }

  function build() {
    const T = THREE;
    const V3 = (x, y, z) => new T.Vector3(x, y, z);

    // ---------- renderer / scene / camera ----------
    const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    el.appendChild(renderer.domElement);

    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(32, 1, 0.1, 100);

    // Reflection environment: dark studio with soft boxes, so the paint and carbon actually shine
    (function env() {
      const e = new T.Scene();
      e.add(new T.Mesh(new T.SphereGeometry(50, 32, 16), new T.ShaderMaterial({
        side: T.BackSide,
        vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: "varying vec3 vP; void main(){ float h = vP.y * 0.5 + 0.5; vec3 c = mix(vec3(0.03, 0.03, 0.04), vec3(0.5, 0.53, 0.6), smoothstep(0.4, 1.0, h)); c = mix(c, vec3(0.1, 0.02, 0.02), smoothstep(0.42, 0.0, h)); gl_FragColor = vec4(c, 1.0); }"
      })));
      const panel = (w, h, x, y, z, k, col) => {
        const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(k), side: T.DoubleSide }));
        m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m);
      };
      panel(34, 10, 0, 32, 0, 6, 0xffffff);
      panel(20, 10, 32, 8, 10, 4, 0xffffff);
      panel(20, 10, -32, 8, -10, 3, 0xffe6d4);
      panel(16, 6, 0, 6, -36, 5, 0xff3b2a);
      panel(16, 6, 0, 5, 36, 2, 0xcfe0ff);
      const pm = new T.PMREMGenerator(renderer);
      scene.environment = pm.fromScene(e, 0.02).texture;
      pm.dispose();
    })();

    scene.add(new T.HemisphereLight(0xffffff, 0x1a0c0c, 0.35));
    const key = new T.DirectionalLight(0xffffff, 1.5); key.position.set(4, 8, 6); scene.add(key);
    const rim = new T.DirectionalLight(0xff2a1a, 1.2); rim.position.set(-6, 3, -7); scene.add(rim);

    // ---------- materials ----------
    const red = new T.MeshPhysicalMaterial({ color: 0xd90a0a, metalness: 0.35, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.06 });
    const black = new T.MeshPhysicalMaterial({ color: 0x0c0c10, metalness: 0.55, roughness: 0.35, clearcoat: 0.7, clearcoatRoughness: 0.2 });
    const white = new T.MeshPhysicalMaterial({ color: 0xf4f4f4, metalness: 0.1, roughness: 0.3, clearcoat: 1 });
    const rubber = new T.MeshStandardMaterial({ color: 0x0d0d0f, metalness: 0, roughness: 0.9, side: T.DoubleSide });
    const rimMat = new T.MeshStandardMaterial({ color: 0x2b2b32, metalness: 0.85, roughness: 0.3 });
    const dark = new T.MeshStandardMaterial({ color: 0x050507, metalness: 0.3, roughness: 0.6 });
    const glow = new T.MeshBasicMaterial({ color: 0xff2a1a });

    // ---------- model helpers ----------
    // car: x = sideways, y = up, z = forward (the nose points to +z)
    const car = new T.Group();
    const pivot = new T.Group();
    pivot.add(car);
    scene.add(pivot);
    car.position.y = -0.5;

    const add = (geo, mat, x, y, z) => {
      const m = new T.Mesh(geo, mat);
      m.position.set(x || 0, y || 0, z || 0);
      car.add(m);
      return m;
    };

    // Side profile [z, y] pushed out sideways into a bevelled solid, centred on x = 0
    function prof(pts, depth, bevel) {
      const s = new T.Shape();
      pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])));
      const g = new T.ExtrudeGeometry(s, {
        depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.8, bevelSegments: 4, curveSegments: 8, steps: 1
      });
      g.translate(0, 0, -depth / 2);
      g.rotateY(-Math.PI / 2);
      return g;
    }
    // Top-view outline [x, z] given a small thickness, sits on y = 0
    function plan(pts, h, bevel) {
      const s = new T.Shape();
      pts.forEach((p, i) => (i ? s.lineTo(p[0], -p[1]) : s.moveTo(p[0], -p[1])));
      const g = new T.ExtrudeGeometry(s, {
        depth: h, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2
      });
      g.rotateX(-Math.PI / 2);
      return g;
    }
    const halfW = (g) => { g.computeBoundingBox(); return g.boundingBox.max.x; };
    function rod(a, b, r, mat) {
      const d = new T.Vector3().subVectors(b, a);
      const m = new T.Mesh(new T.CylinderGeometry(r, r, d.length(), 8), mat);
      m.position.copy(a).addScaledVector(d, 0.5);
      m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.clone().normalize());
      car.add(m);
    }
    function tube(points, r, mat) {
      car.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points), 24, r, 8, false), mat));
    }

    // Flat decal following a side face. s = +1 for the +x side, -1 for the -x side. pts are [z, y].
    function sideShape(pts, mat, x, s) {
      const sh = new T.Shape();
      pts.forEach((p, i) => { const u = s > 0 ? -p[0] : p[0]; i ? sh.lineTo(u, p[1]) : sh.moveTo(u, p[1]); });
      const m = new T.Mesh(new T.ShapeGeometry(sh), mat);
      m.rotation.y = s * Math.PI / 2;
      m.position.x = s * x;
      car.add(m);
    }
    const decalMat = (extra) => Object.assign({ transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, toneMapped: false }, extra);
    function textTex(txt, color, font, w, h) {
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      const g = c.getContext("2d");
      g.font = font; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
      g.strokeStyle = "rgba(8,8,12,0.95)"; g.lineWidth = 12; g.strokeText(txt, w / 2, h / 2 + 4);
      g.fillStyle = color; g.fillText(txt, w / 2, h / 2 + 4);
      const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4;
      return t;
    }
    function sideText(tex, w, h, x, y, z, s) {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial(decalMat({ map: tex })));
      m.rotation.y = s * Math.PI / 2;
      m.position.set(s * x, y, z);
      car.add(m);
    }

    // ---------- chassis ----------
    // floor + plank
    add(plan([[-0.55, -2.3], [0.55, -2.3], [0.95, -1.3], [0.95, 0.8], [0.5, 1.7], [-0.5, 1.7], [-0.95, 0.8], [-0.95, -1.3]], 0.04, 0.01), black, 0, 0.07, 0);
    // diffuser sweeping up at the back
    add(prof([[-2.2, 0.08], [-2.78, 0.3], [-2.78, 0.4], [-1.5, 0.2], [-1.5, 0.08]], 0.85, 0.03), black);

    // tub (cockpit surround)
    const tubG = prof([[1.15, 0.2], [1.15, 0.5], [0.7, 0.62], [0.35, 0.7], [-0.35, 0.73], [-0.75, 0.7], [-0.75, 0.2]], 0.4, 0.07);
    add(tubG, red);

    // nose cone (round, tapered, slightly drooped)
    const nose = new T.Mesh(new T.CylinderGeometry(0.045, 0.2, 1.6, 28).rotateX(Math.PI / 2), red);
    nose.scale.y = 0.78; nose.position.set(0, 0.3, 1.95); nose.rotation.x = 0.07;
    car.add(nose);
    add(new T.SphereGeometry(0.05, 12, 8), black, 0, 0.235, 2.76);

    // engine cover, shark fin, airbox
    const coverG = prof([[-0.3, 0.55], [-0.75, 0.8], [-1.5, 0.72], [-2.3, 0.5], [-2.8, 0.38], [-2.8, 0.25], [-2.2, 0.2], [-0.3, 0.2]], 0.32, 0.1);
    add(coverG, red);
    add(prof([[-0.85, 0.86], [-2.6, 0.58], [-2.6, 0.52], [-0.85, 0.74]], 0.03, 0.01), red);
    add(prof([[-0.05, 0.75], [-0.3, 0.97], [-0.85, 0.95], [-0.95, 0.75]], 0.22, 0.05), black);
    add(new T.BoxGeometry(0.1, 0.12, 0.03), glow, 0, 0.36, -2.91); // rear rain light

    // sidepods
    const sideX = 0.6;
    [-1, 1].forEach((s) => {
      add(prof([[0.55, 0.22], [0.55, 0.5], [0.1, 0.6], [-0.9, 0.52], [-0.9, 0.22]], 0.4, 0.08), red, s * sideX, 0, 0);
      add(prof([[0.5, 0.09], [0.5, 0.25], [-0.9, 0.25], [-0.9, 0.09]], 0.36, 0.03), black, s * sideX, 0, 0);
      add(prof([[-0.7, 0.2], [-0.7, 0.5], [-1.6, 0.36], [-2.1, 0.26], [-2.1, 0.14]], 0.26, 0.07), red, s * 0.3, 0, 0);
      add(new T.BoxGeometry(0.34, 0.22, 0.03), dark, s * sideX, 0.38, 0.64);            // sidepod inlet
      // bargeboards
      add(prof([[0.95, 0.1], [1.0, 0.34], [0.45, 0.3], [0.38, 0.1]], 0.015, 0.006), black, s * 0.8, 0, 0);
      add(prof([[0.85, 0.1], [0.9, 0.28], [0.45, 0.25], [0.4, 0.1]], 0.015, 0.006), red, s * 0.72, 0, 0);
    });
    // white swooshes on the sidepods
    const podW = sideX + 0.2 + 0.08 + 0.004;
    [-1, 1].forEach((s) => {
      sideShape([[0.45, 0.31], [0.5, 0.35], [-0.5, 0.46], [-0.85, 0.43], [-0.5, 0.41]], new T.MeshBasicMaterial(decalMat({ color: 0xf4f4f4 })), podW, s);
    });

    // cockpit, driver and halo
    add(new T.BoxGeometry(0.3, 0.05, 0.62), dark, 0, 0.745, 0.05);
    const helmet = add(new T.SphereGeometry(0.13, 20, 14), white, 0, 0.82, -0.08);
    helmet.scale.set(1, 1.05, 1.12);
    add(new T.BoxGeometry(0.2, 0.06, 0.07), dark, 0, 0.84, 0.04);
    add(new T.TorusGeometry(0.128, 0.012, 8, 28), red, 0, 0.82, -0.08).rotation.x = Math.PI / 2;
    const haloPts = [V3(-0.3, 0.74, -0.38), V3(-0.37, 0.94, -0.1), V3(-0.26, 1.0, 0.3), V3(0, 0.97, 0.52)];
    tube(haloPts, 0.024, red);
    tube(haloPts.map((p) => V3(-p.x, p.y, p.z)), 0.024, red);
    tube([V3(0, 0.97, 0.52), V3(0, 0.84, 0.66), V3(0, 0.66, 0.8)], 0.026, red);

    // ---------- front wing ----------
    add(plan([[-1.0, 2.62], [1.0, 2.62], [1.0, 2.92], [0.3, 3.0], [-0.3, 3.0], [-1.0, 2.92]], 0.025, 0.006), black, 0, 0.09, 0);
    [[0.15, 2.78, black], [0.215, 2.73, red], [0.28, 2.68, red]].forEach((f) => {
      const m = add(new T.BoxGeometry(1.94, 0.022, 0.17), f[2], 0, f[0], f[1]);
      m.rotation.x = -0.3;
    });
    [-1, 1].forEach((s) => {
      add(prof([[2.58, 0.06], [2.55, 0.36], [3.0, 0.3], [3.06, 0.07]], 0.02, 0.008), red, s * 1.02, 0, 0);
      add(new T.BoxGeometry(0.03, 0.17, 0.1), black, s * 0.1, 0.18, 2.35);              // pylons
    });

    // ---------- rear wing ----------
    const rw1 = add(new T.BoxGeometry(1.32, 0.04, 0.4), red, 0, 0.98, -2.8); rw1.rotation.x = 0.12;
    const rw2 = add(new T.BoxGeometry(1.32, 0.03, 0.3), red, 0, 1.1, -2.88); rw2.rotation.x = 0.28;
    add(new T.BoxGeometry(1.0, 0.03, 0.26), black, 0, 0.62, -2.76).rotation.x = 0.1;   // beam wing
    add(new T.BoxGeometry(0.07, 0.5, 0.2), black, 0, 0.72, -2.68);                      // main pillar
    const fiaTex = textTex("FIA", "#ffffff", "900 86px Arial", 256, 128);
    [-1, 1].forEach((s) => {
      add(new T.BoxGeometry(0.025, 0.72, 0.64), black, s * 0.67, 0.8, -2.8);          // endplates
      add(new T.BoxGeometry(0.03, 0.1, 0.5), red, s * 0.67, 1.16, -2.84);
      sideText(fiaTex, 0.2, 0.1, 0.684, 0.8, -2.8, s);
    });

    // ---------- number decals on the engine cover ----------
    const numTex = textTex("26", "#ffffff", "italic 900 120px Arial", 256, 160);
    sideText(numTex, 0.42, 0.26, halfW(coverG) + 0.003, 0.47, -1.35, 1);
    sideText(numTex, 0.42, 0.26, halfW(coverG) + 0.003, 0.47, -1.35, -1);

    // ---------- wheels ----------
    function pirelli() {
      const c = document.createElement("canvas"); c.width = c.height = 512;
      const g = c.getContext("2d");
      g.strokeStyle = "#ffd800"; g.lineWidth = 7; g.beginPath(); g.arc(256, 256, 222, 0, 6.2832); g.stroke();
      g.fillStyle = "#ffd800"; g.font = "900 40px Arial"; g.textAlign = "center"; g.textBaseline = "middle";
      [0, Math.PI].forEach((a) => { g.save(); g.translate(256, 256); g.rotate(a); g.fillText("PZERO", 0, -188); g.restore(); });
      const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4;
      return t;
    }
    const tyreTex = pirelli();
    const wheels = [];
    function wheel(r, w, s, x, y, z) {
      const g = new T.Group(), sp = new T.Group();
      g.add(sp);
      const hw = w / 2, rr = 0.05, pts = [new T.Vector2(r * 0.5, -hw), new T.Vector2(r - rr, -hw)];
      for (let i = 1; i <= 4; i++) { const a = i / 4 * Math.PI / 2; pts.push(new T.Vector2(r - rr + Math.sin(a) * rr, -hw + rr - Math.cos(a) * rr)); }
      for (let i = 0; i <= 4; i++) { const a = i / 4 * Math.PI / 2; pts.push(new T.Vector2(r - rr + Math.cos(a) * rr, hw - rr + Math.sin(a) * rr)); }
      pts.push(new T.Vector2(r * 0.5, hw));
      sp.add(new T.Mesh(new T.LatheGeometry(pts, 56).rotateZ(Math.PI / 2), rubber));

      const face = hw + 0.003;
      const label = new T.Mesh(new T.CircleGeometry(r * 0.88, 48), new T.MeshBasicMaterial(decalMat({ map: tyreTex })));
      label.rotation.y = s * Math.PI / 2; label.position.x = s * face; sp.add(label);
      const cover = new T.Mesh(new T.CylinderGeometry(r * 0.52, r * 0.52, 0.06, 40).rotateZ(Math.PI / 2), rimMat);
      cover.position.x = s * (hw - 0.01); sp.add(cover);
      for (let i = 0; i < 6; i++) {
        const arm = new T.Group(); arm.rotation.x = i * Math.PI / 3; arm.position.x = s * (hw + 0.022);
        const slot = new T.Mesh(new T.BoxGeometry(0.012, r * 0.3, r * 0.08), dark);
        slot.position.y = r * 0.29; arm.add(slot); sp.add(arm);
      }
      const cap = new T.Mesh(new T.CylinderGeometry(r * 0.13, r * 0.13, 0.07, 20).rotateZ(Math.PI / 2), red);
      cap.position.x = s * (hw + 0.02); sp.add(cap);

      g.position.set(x, y, z);
      car.add(g);
      wheels.push(sp);
    }
    [-1, 1].forEach((s) => {
      wheel(0.34, 0.32, s, s * 0.84, 0.34, 1.75);
      wheel(0.37, 0.4, s, s * 0.86, 0.37, -1.5);
      // front suspension
      let hub = V3(s * 0.66, 0.34, 1.75);
      rod(V3(s * 0.2, 0.5, 1.6), hub.clone().add(V3(0, 0.12, 0)), 0.012, black);
      rod(V3(s * 0.2, 0.5, 1.9), hub.clone().add(V3(0, 0.12, 0)), 0.012, black);
      rod(V3(s * 0.25, 0.2, 1.55), hub.clone().add(V3(0, -0.1, 0)), 0.012, black);
      rod(V3(s * 0.25, 0.2, 1.95), hub.clone().add(V3(0, -0.1, 0)), 0.012, black);
      rod(V3(s * 0.15, 0.38, 1.9), hub.clone().add(V3(0, 0.04, 0.1)), 0.01, black);
      // rear suspension
      hub = V3(s * 0.66, 0.37, -1.5);
      rod(V3(s * 0.25, 0.55, -1.35), hub.clone().add(V3(0, 0.13, 0)), 0.012, black);
      rod(V3(s * 0.25, 0.55, -1.65), hub.clone().add(V3(0, 0.13, 0)), 0.012, black);
      rod(V3(s * 0.3, 0.2, -1.35), hub.clone().add(V3(0, -0.1, 0)), 0.012, black);
      rod(V3(s * 0.3, 0.2, -1.65), hub.clone().add(V3(0, -0.1, 0)), 0.012, black);
    });

    // ---------- sizing ----------
    function resize() {
      const w = Math.max(1, el.clientWidth), h = Math.max(1, el.clientHeight), asp = w / h;
      renderer.setSize(w, h, false);
      camera.aspect = asp; camera.updateProjectionMatrix();
      const R = asp < 1 ? 3.2 : 2.8, vf = camera.fov * Math.PI / 180;
      const dV = R / Math.tan(vf / 2), dH = R / Math.tan(Math.atan(Math.tan(vf / 2) * asp));
      camera.position.set(0, 0, Math.max(dV, dH));
      camera.lookAt(0, 0, 0);
    }
    resize();
    addEventListener("resize", resize);

    // ---------- scroll-driven spin ----------
    let yaw = 0.6, pitch = 0.2, roll = 0, spin = 0;
    function draw(t) {
      const y = scrollY;
      const ty = 0.6 + y * 0.0042 + (REDUCE ? 0 : t * 0.00009);   // keeps turning round
      const tp = 0.15 + Math.sin(y * 0.0013) * 0.9;               // dips under, climbs over the top
      const tr = Math.sin(y * 0.0009 + 1) * 0.22;                 // slow banking
      yaw += (ty - yaw) * 0.07; pitch += (tp - pitch) * 0.07; roll += (tr - roll) * 0.07;
      pivot.rotation.set(pitch, yaw, roll, "YXZ");
      spin += (y * 0.03 - spin) * 0.1;
      wheels.forEach((w) => { w.rotation.x = spin; });
      renderer.render(scene, camera);
    }
    if (REDUCE) {
      yaw = 0.6; pitch = 0.2; draw(0);
      addEventListener("resize", () => draw(0));
      addEventListener("scroll", () => draw(0), { passive: true });
      return;
    }
    (function loop(t) { draw(t); requestAnimationFrame(loop); })(0);
  }

  let ok = typeof THREE !== "undefined";
  if (ok) {
    try { build(); }
    catch (err) { console.warn("3D car could not start, using the flat car instead.", err); ok = false; el.innerHTML = ""; }
  }
  if (!ok) legacy();
})();


// ===== CUSTOM CURSOR: dot + tyre ring + speed trail + click burst =====
(function () {
  if (REDUCE || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const mk = (tag, cls) => { const e = document.createElement(tag); e.className = cls; document.body.append(e); return e; };
  const dot = mk("div", "cursor-dot"), ring = mk("div", "cursor-ring");
  dot.innerHTML = '<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><path d="M3 3 L3 26 L9 20.5 L13.2 29.5 L18 27.3 L13.8 18.4 L22 18.2 Z" fill="#e10600" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/></svg>';
  const cv = mk("canvas", ""); cv.id = "cursor-trail";
  const ctx = cv.getContext("2d");
  const size = () => { cv.width = innerWidth; cv.height = innerHeight; };
  size(); addEventListener("resize", size);
  document.body.classList.add("custom-cursor");

  let mx = -100, my = -100, rx = mx, ry = my;
  const pts = [];
  addEventListener("pointermove", e => {
    mx = e.clientX; my = e.clientY;
    pts.push({ x: mx, y: my, t: performance.now() });
    document.body.classList.add("cursor-on");
    const t = e.target;
    const hov = !!t.closest("a, button, .project-card, .tool, .image-box, [data-open]");
    ring.classList.toggle("hover", hov); dot.classList.toggle("hover", hov);
    const text = !!t.closest("input, textarea");
    dot.classList.toggle("hide", text); ring.classList.toggle("hide", text);
  });
  addEventListener("pointerdown", e => {
    ring.classList.add("down"); dot.classList.add("down");
    const b = mk("div", "cursor-burst");
    b.style.left = e.clientX + "px"; b.style.top = e.clientY + "px";
    setTimeout(() => b.remove(), 520);
  });
  addEventListener("pointerup", () => { ring.classList.remove("down"); dot.classList.remove("down"); });
  document.addEventListener("mouseleave", () => document.body.classList.remove("cursor-on"));

  (function loop() {
    rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
    dot.style.transform = `translate(${mx}px, ${my}px)`;
    ring.style.transform = `translate(${rx}px, ${ry}px)`;

    const now = performance.now();
    while (pts.length && now - pts[0].t > 350) pts.shift();
    ctx.clearRect(0, 0, cv.width, cv.height);
    const red = getComputedStyle(document.body).getPropertyValue("--red").trim();
    ctx.strokeStyle = red; ctx.lineCap = "round";
    for (let i = 1; i < pts.length; i++) {
      const life = 1 - (now - pts[i].t) / 350;
      ctx.globalAlpha = Math.max(0, life) * 0.7; ctx.lineWidth = 1 + life * 4;
      ctx.beginPath(); ctx.moveTo(pts[i - 1].x, pts[i - 1].y); ctx.lineTo(pts[i].x, pts[i].y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(loop);
  })();
})();