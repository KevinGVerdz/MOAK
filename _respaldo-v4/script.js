// ====== CONFIGURACIÓN ======
// WhatsApp con lada de México (52) + número a 10 dígitos
const WHATSAPP = "525645844467";
const FACEBOOK = "https://www.facebook.com/profile.php?id=61596286282877";

const PRODUCTS = [
  { id: "megabox",   group: null,     name: "MEGA BOX",                  desc: "14 piezas (8 Boneles y 6 Alitas) con papas y un postre", price: 200 },
  { id: "alitas-p",  group: "papas",  name: "Orden de Alitas con papas", desc: "6 u 8 piezas con papas a la francesa", price: 90 },
  { id: "boneles-p", group: "papas",  name: "Orden de Boneles con papas",desc: "8 piezas con papas a la francesa", price: 110 },
  { id: "tenders-p", group: "papas",  name: "Orden de Tenders con papas",desc: "2 piezas con papas a la francesa", price: 110 },
  { id: "alitas-s",  group: "solos",  name: "Orden de Alitas solas",     desc: "Bañadas en tu salsa favorita", price: 50 },
  { id: "boneles-s", group: "solos",  name: "Orden de Boneles solos",    desc: "Bañados en tu salsa favorita", price: 60 },
  { id: "tenders-s", group: "solos",  name: "Orden de Tenders solos",    desc: "Crujientes y jugosos", price: 70 },
  { id: "papas",     group: "extras", name: "Papas a la Francesa",       desc: "Doraditas y crujientes", price: 50 },
  { id: "postre",    group: "extras", name: "Postre",                    desc: "El toque dulce para cerrar", price: 15 },
];

const SALSAS = [
  "BBQ", "Tamarindo", "Mr. Wings", "Naranja Chipotle", "Mango Habanero",
  "Ranch", "Mezcal", "Blue Cheese", "Xhot", "Sriracha",
];

// ====== UTILIDADES ======
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const money = (n) => "$" + n.toLocaleString("es-MX");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
const restart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

// ====== RENDER ======
for (const p of PRODUCTS) {
  if (!p.group) continue;
  const li = document.createElement("li");
  li.className = "menu-item reveal";
  li.innerHTML = `
    <div>
      <div class="menu-item__row">
        <h4>${p.name}</h4>
        <span class="menu-item__dots"></span>
        <span class="menu-item__price">${money(p.price)}</span>
      </div>
      <p>${p.desc}</p>
    </div>
    <button class="add" data-add="${p.id}" aria-label="Agregar ${p.name}">+</button>`;
  $("#list-" + p.group).appendChild(li);
}

$("#salsasList").innerHTML = SALSAS
  .map((s, i) => `<li class="reveal" data-n="${String(i + 1).padStart(2, "0")}"><span class="glow"></span><strong>${s}</strong></li>`)
  .join("");

// Marquesinas (contenido duplicado para un loop continuo)
const words = ["Alitas", "Boneles", "Tenders", ...SALSAS, "Mega Box"];
$$("[data-marquee]").forEach((track, i) => {
  const list = (i ? words : [...words].reverse()).map((s) => `<span>${s}</span>`).join("");
  track.innerHTML = list + list;
});

// ====== LINKS ======
const waBase = `https://wa.me/${WHATSAPP}`;
$$("[data-wa]").forEach((a) => {
  a.href = `${waBase}?text=${encodeURIComponent("¡Hola Alitas MOAK! Quiero hacer un pedido")}`;
});
$$("[data-fb]").forEach((a) => (a.href = FACEBOOK));
$("#year").textContent = new Date().getFullYear();

// ====== PRELOADER + ENTRADA ======
function countUp(el) {
  const target = +el.dataset.count;
  if (reduceMotion) { el.textContent = target; return; }
  const t0 = performance.now(), dur = 1400;
  const step = (t) => {
    const k = Math.min(1, (t - t0) / dur);
    el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

let started = false;
function startSite() {
  if (started) return;
  started = true;
  loaderBar.style.width = "100%";
  setTimeout(() => {
    $("#loader").classList.add("done");
    document.body.classList.remove("is-loading");
    document.body.classList.add("loaded");
    setTimeout(() => $$("[data-count]").forEach(countUp), 700);
    setTimeout(() => $("#loader").remove(), 1200);
  }, reduceMotion ? 0 : 350);
}
const loaderBar = $("#loaderBar");
requestAnimationFrame(() => { if (!started) loaderBar.style.width = "60%"; });
window.addEventListener("load", startSite);
setTimeout(startSite, 2500); // por si alguna imagen tarda demasiado

// ====== SCROLL: nav, barra de progreso, línea de pasos ======
const nav = $("#nav");
const progress = $("#progress");
const stepsWrap = $(".steps-wrap");
const stepsLine = $("#stepsLine");
let ticking = false;
function onScroll() {
  const y = scrollY;
  const max = document.documentElement.scrollHeight - innerHeight;
  nav.classList.toggle("scrolled", y > 30);
  progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  const r = stepsWrap.getBoundingClientRect();
  const k = Math.min(1, Math.max(0, (innerHeight * 0.8 - r.top) / (r.height * 0.8)));
  stepsLine.style.transform = `scaleX(${k})`;
  ticking = false;
}
addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();

// Sección activa en el menú
const spy = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    $$("[data-spy]").forEach((a) => a.classList.toggle("active", a.dataset.spy === e.target.id));
  }
}, { rootMargin: "-45% 0px -50% 0px" });
["menu", "salsas", "como-pedir", "contacto"].forEach((id) => spy.observe(document.getElementById(id)));

// Aparición escalonada al hacer scroll
const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    const el = e.target;
    el.classList.add("in");
    io.unobserve(el);
    // quitamos el retraso para que los hovers respondan al instante
    setTimeout(() => (el.style.transitionDelay = ""), 1200);
  }
}, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
const groups = new Map();
$$(".reveal").forEach((el) => {
  const key = el.parentElement;
  const i = groups.get(key) || 0;
  groups.set(key, i + 1);
  el.style.transitionDelay = `${Math.min(i, 6) * 80}ms`;
  io.observe(el);
});

// ====== EFECTOS CON CURSOR (solo escritorio) ======
if (finePointer && !reduceMotion) {
  // Spotlight y parallax del logo en el hero
  const hero = $(".hero");
  const heroLogo = $("#heroLogo");
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    hero.style.setProperty("--mx", `${x}px`);
    hero.style.setProperty("--my", `${y}px`);
    const dx = (x / r.width - 0.5), dy = (y / r.height - 0.5);
    heroLogo.style.setProperty("--px", `${dx * -24}px`);
    heroLogo.style.setProperty("--py", `${dy * -24}px`);
  });
  hero.addEventListener("pointerleave", () => {
    heroLogo.style.setProperty("--px", "0px");
    heroLogo.style.setProperty("--py", "0px");
  });

  // Botones magnéticos
  $$(".magnetic").forEach((b) => {
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.25}px ${(e.clientY - r.top - r.height / 2) * 0.35}px`;
    });
    b.addEventListener("pointerleave", () => (b.style.translate = ""));
  });

  // Inclinación 3D de la Mega Box
  const feature = $("#feature");
  feature.addEventListener("pointermove", (e) => {
    if (!feature.classList.contains("in")) return;
    const r = feature.getBoundingClientRect();
    const rx = ((e.clientY - r.top) / r.height - 0.5) * -5;
    const ry = ((e.clientX - r.left) / r.width - 0.5) * 7;
    feature.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  });
  feature.addEventListener("pointerleave", () => (feature.style.transform = ""));

  // Brillo que sigue al cursor en las salsas
  $("#salsasList").addEventListener("pointermove", (e) => {
    const li = e.target.closest("li");
    if (!li) return;
    const r = li.getBoundingClientRect();
    li.style.setProperty("--x", `${e.clientX - r.left}px`);
    li.style.setProperty("--y", `${e.clientY - r.top}px`);
  });
}

// ====== MENÚ MÓVIL ======
const toggleNav = (open) => {
  $("#navLinks").classList.toggle("open", open);
  $("#navToggle").classList.toggle("open", open);
};
$("#navToggle").addEventListener("click", () => toggleNav(!$("#navLinks").classList.contains("open")));
$$("#navLinks a").forEach((a) => a.addEventListener("click", () => toggleNav(false)));

// ====== AVISO ======
let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17 19 7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg><span></span>`;
  t.querySelector("span").textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 1800);
}

// ====== CARRITO ======
const cart = {}; // id -> cantidad
const chosenSalsas = new Set();
const fab = $("#cartFab");

function flyToCart(from) {
  if (reduceMotion) return;
  const a = from.getBoundingClientRect();
  const b = fab.getBoundingClientRect();
  const dot = document.createElement("span");
  dot.className = "fly";
  document.body.appendChild(dot);
  const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2;
  const x1 = b.left + 26, y1 = b.top + b.height / 2;
  dot.animate([
    { left: `${x0}px`, top: `${y0}px`, transform: "scale(1)", opacity: 1 },
    { left: `${(x0 + x1) / 2}px`, top: `${Math.min(y0, y1) - 120}px`, transform: "scale(1.3)", opacity: 1, offset: 0.45 },
    { left: `${x1}px`, top: `${y1}px`, transform: "scale(.4)", opacity: 0.6 },
  ], { duration: 750, easing: "cubic-bezier(.5,0,.3,1)" }).onfinish = () => {
    dot.remove();
    restart(fab, "bump");
  };
}

document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-add]");
  if (!btn) return;
  const id = btn.dataset.add;
  cart[id] = (cart[id] || 0) + 1;
  restart(btn, "pop");
  burst(btn);
  flyToCart(btn);
  if (reduceMotion) restart(fab, "bump");
  toast(`${PRODUCTS.find((p) => p.id === id).name} agregado`);
  $("#formMsg").textContent = "";
  renderCart();
});

$("#salsaChips").innerHTML = SALSAS.map((s) => `<button type="button" data-salsa="${s}">${s}</button>`).join("");
$("#salsaChips").addEventListener("click", (e) => {
  const b = e.target.closest("[data-salsa]");
  if (!b) return;
  const s = b.dataset.salsa;
  chosenSalsas.has(s) ? chosenSalsas.delete(s) : chosenSalsas.add(s);
  b.classList.toggle("on");
});

const total = () => PRODUCTS.reduce((t, p) => t + (cart[p.id] || 0) * p.price, 0);

function renderCart() {
  const items = PRODUCTS.filter((p) => cart[p.id]);
  const count = items.reduce((n, p) => n + cart[p.id], 0);
  $("#cartCount").textContent = count;
  rollTo($("#cartTotalFab"), total());
  rollTo($("#cartTotal"), total());
  $("#cartEmpty").style.display = items.length ? "none" : "flex";
  $("#cartList").innerHTML = items.map((p) => `
    <li>
      <span class="name">${p.name}</span>
      <span class="qty">
        <button data-dec="${p.id}" aria-label="Quitar uno">−</button>
        ${cart[p.id]}
        <button data-inc="${p.id}" aria-label="Agregar uno">+</button>
      </span>
      <span class="sub">${money(cart[p.id] * p.price)}</span>
    </li>`).join("");
  // solo los nuevos se animan: quitamos la animación a los demás
  $$("#cartList li").forEach((li) => (li.style.animation = "none"));
}

$("#cartList").addEventListener("click", (e) => {
  const inc = e.target.closest("[data-inc]");
  const dec = e.target.closest("[data-dec]");
  if (inc) cart[inc.dataset.inc]++;
  if (dec) {
    const id = dec.dataset.dec;
    if (--cart[id] <= 0) delete cart[id];
  }
  renderCart();
});

const drawer = $("#drawer");
const openDrawer = () => {
  drawer.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
  $$("#cartList li").forEach((li, i) => {
    li.style.animation = "";
    li.style.animationDelay = `${120 + i * 60}ms`;
  });
};
const closeDrawer = () => { drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); };
fab.addEventListener("click", openDrawer);
drawer.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeDrawer(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeDrawer(); toggleNav(false); } });

$("#sendOrder").addEventListener("click", () => {
  const items = PRODUCTS.filter((p) => cart[p.id]);
  const msg = $("#formMsg");
  if (!items.length) {
    msg.textContent = "Agrega al menos un producto a tu pedido.";
    restart($("#sendOrder"), "shake");
    return;
  }
  msg.textContent = "";
  const lines = [
    "¡Hola Alitas MOAK! Quiero hacer un pedido:",
    "",
    ...items.map((p) => `• ${cart[p.id]} x ${p.name} — ${money(cart[p.id] * p.price)}`),
    "",
    `*Total: ${money(total())}*`,
  ];
  if (chosenSalsas.size) lines.push(`Salsas: ${[...chosenSalsas].join(", ")}`);
  const name = $("#fName").value.trim();
  const addr = $("#fAddr").value.trim();
  const notes = $("#fNotes").value.trim();
  if (name) lines.push(`Nombre: ${name}`);
  if (addr) lines.push(`Dirección: ${addr}`);
  if (notes) lines.push(`Notas: ${notes}`);

  window.open(`${waBase}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank");
});

// =====================================================================
//  v4 — Efectos extra
// =====================================================================

// ---- Total que "rueda" hasta el nuevo valor ----
const rolls = new WeakMap();
function rollTo(el, value) {
  const from = +(el.dataset.v || 0);
  el.dataset.v = value;
  if (reduceMotion || from === value) { el.textContent = money(value); return; }
  cancelAnimationFrame(rolls.get(el));
  const t0 = performance.now(), dur = 550;
  const step = (t) => {
    const k = Math.min(1, (t - t0) / dur);
    el.textContent = money(Math.round(from + (value - from) * (1 - Math.pow(1 - k, 3))));
    if (k < 1) rolls.set(el, requestAnimationFrame(step));
    else restart(el, "num-flash");
  };
  rolls.set(el, requestAnimationFrame(step));
}

// ---- Chispas doradas al agregar ----
function burst(btn) {
  if (reduceMotion) return;
  const r = btn.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  for (let i = 0; i < 14; i++) {
    const s = document.createElement("span");
    s.className = "spark";
    s.style.left = `${cx}px`;
    s.style.top = `${cy}px`;
    document.body.appendChild(s);
    const a = (i / 14) * Math.PI * 2 + Math.random() * 0.4;
    const d = 36 + Math.random() * 46;
    s.animate([
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px) scale(0)`, opacity: 0 },
    ], { duration: 550 + Math.random() * 350, easing: "cubic-bezier(.2,.8,.2,1)" }).onfinish = () => s.remove();
  }
}

// ---- Onda al tocar botones ----
document.addEventListener("pointerdown", (e) => {
  const b = e.target.closest(".btn");
  if (!b || reduceMotion) return;
  const r = b.getBoundingClientRect();
  const rip = document.createElement("span");
  rip.className = "rip";
  rip.style.left = `${e.clientX - r.left}px`;
  rip.style.top = `${e.clientY - r.top}px`;
  b.appendChild(rip);
  setTimeout(() => rip.remove(), 750);
});

// ---- Letras del título que brincan al pasar el cursor ----
$("#inicio h1").setAttribute("aria-label", "Alitas MOAK");
$$(".hero h1 .line > span").forEach((span) => {
  span.innerHTML = [...span.textContent]
    .map((c, i) => `<span class="ch" style="--i:${i}" aria-hidden="true">${c}</span>`).join("");
  span.classList.add("split");
});

// ---- Texto que se "descifra" ----
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*";
function scramble(el) {
  if (reduceMotion || el.dataset.scrambled) return;
  el.dataset.scrambled = "1";
  const final = el.textContent;
  let f = 0;
  const id = setInterval(() => {
    el.textContent = [...final].map((c, i) =>
      /[\s·]/.test(c) || i < f / 2 ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0]).join("");
    if (++f / 2 >= final.length) { clearInterval(id); el.textContent = final; }
  }, 28);
}
new MutationObserver((_, mo) => {
  if (document.body.classList.contains("loaded")) {
    setTimeout(() => scramble($(".eyebrow")), 250);
    mo.disconnect();
  }
}).observe(document.body, { attributes: true, attributeFilter: ["class"] });
const scrambleIO = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { scramble(e.target); scrambleIO.unobserve(e.target); }
}, { threshold: 1 });
$$(".head__num, .menu-col__title").forEach((el) => scrambleIO.observe(el));

// ---- Salsa que escurre en la sección de salsas ----
(() => {
  const box = $("#drips");
  const n = 16;
  let html = "";
  for (let i = 0; i < n; i++) {
    const left = (i + 0.2 + Math.random() * 0.6) / n * 100;
    const w = 10 + Math.random() * 16;
    const h = 18 + Math.random() * 70;
    html += `<span class="drip" style="left:${left}%;--w:${w}px;--h:${h}px;--d:${(Math.random() * 0.7).toFixed(2)}s;--f:${(Math.random() * 3).toFixed(2)}s"></span>`;
  }
  box.innerHTML = html;
  new IntersectionObserver((entries, o) => {
    if (entries[0].isIntersecting) { box.classList.add("pour"); o.disconnect(); }
  }, { threshold: 0.15 }).observe($("#salsas"));
})();

// ---- Chispas de parrilla en el hero ----
(() => {
  if (reduceMotion) return;
  const canvas = $("#embers");
  const ctx = canvas.getContext("2d");
  const hero = $(".hero");
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const N = innerWidth < 700 ? 30 : 70;
  let w = 0, h = 0, running = false, raf = 0;
  const mouse = { x: -999, y: -999 };
  const parts = [];

  const resize = () => {
    w = hero.offsetWidth; h = hero.offsetHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const spawn = (p, anywhere) => Object.assign(p, {
    x: Math.random() * w,
    y: anywhere ? Math.random() * h : h + 10,
    r: Math.random() * 1.7 + 0.5,
    vy: Math.random() * 0.7 + 0.25,
    vx: (Math.random() - 0.5) * 0.3,
    life: 0,
    max: Math.random() * 420 + 260,
    ph: Math.random() * 6.28,
    hue: 28 + Math.random() * 22,
  });
  resize();
  for (let i = 0; i < N; i++) parts.push(spawn({}, true));

  function frame() {
    ctx.clearRect(0, 0, w, h);
    for (const p of parts) {
      p.life++;
      p.y -= p.vy;
      p.x += p.vx + Math.sin(p.ph + p.life * 0.02) * 0.35;
      // las chispas se apartan del cursor
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < 12000) { const f = (12000 - d2) / 12000; p.x += dx * f * 0.06; p.y += dy * f * 0.06; }
      const k = p.life / p.max;
      if (k >= 1 || p.y < -10) { spawn(p); continue; }
      const a = Math.sin(Math.PI * k) * (0.6 + 0.4 * Math.sin(p.life * 0.25 + p.ph));
      ctx.fillStyle = `hsla(${p.hue}, 95%, 60%, ${a * 0.18})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, 6.283); ctx.fill();
      ctx.fillStyle = `hsla(${p.hue + 10}, 100%, 75%, ${a})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
    }
    raf = requestAnimationFrame(frame);
  }
  const setRunning = (on) => {
    if (on && !running) { running = true; raf = requestAnimationFrame(frame); }
    if (!on && running) { running = false; cancelAnimationFrame(raf); }
  };
  new IntersectionObserver((e) => setRunning(e[0].isIntersecting)).observe(hero);
  addEventListener("resize", resize);
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  hero.addEventListener("pointerleave", () => { mouse.x = mouse.y = -999; });
})();

// ---- Texto gigante que se desliza + bandas que reaccionan a la velocidad ----
(() => {
  if (reduceMotion) return;
  const bigs = [...$$(".bigtext")];
  const marquees = $(".marquees");
  const anims = [...$$("[data-marquee]")].flatMap((t) => t.getAnimations());
  let lastY = scrollY, vel = 0;
  function loop() {
    const y = scrollY;
    vel += ((y - lastY) - vel) * 0.12;
    lastY = y;
    const skew = Math.max(-10, Math.min(10, vel * 0.35));
    marquees.style.setProperty("--skew", `${skew.toFixed(2)}deg`);
    const rate = 1 + Math.min(Math.abs(vel) / 8, 5);
    anims.forEach((a) => (a.playbackRate = rate));
    for (const b of bigs) {
      const r = b.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) continue;
      const k = (innerHeight - r.top) / (innerHeight + r.height);
      b.style.setProperty("--drift", `${((k - 0.5) * innerWidth * 0.4 * b.dataset.drift).toFixed(1)}px`);
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();

// ---- Cursor dorado (solo con mouse) ----
(() => {
  if (!finePointer || reduceMotion) return;
  const dot = $("#cursor"), ring = $("#cursorRing"), label = $("#cursorLabel");
  document.body.classList.add("has-cursor");
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
  addEventListener("pointermove", (e) => {
    mx = e.clientX; my = e.clientY;
    dot.style.translate = `${mx}px ${my}px`;
    dot.classList.remove("is-hidden"); ring.classList.remove("is-hidden");
  });
  document.addEventListener("pointerleave", () => { dot.classList.add("is-hidden"); ring.classList.add("is-hidden"); });
  addEventListener("pointerdown", () => document.body.classList.add("cursor-down"));
  addEventListener("pointerup", () => document.body.classList.remove("cursor-down"));
  (function follow() {
    rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
    ring.style.translate = `${rx}px ${ry}px`;
    requestAnimationFrame(follow);
  })();
  document.addEventListener("pointerover", (e) => {
    const t = e.target;
    const add = t.closest("[data-add]");
    const wa = t.closest("[data-wa]");
    const input = t.closest("input");
    const hot = t.closest("a, button, summary, .salsas li, .chips button");
    const text = add ? "Agregar" : wa ? "Pedir" : "";
    label.textContent = text;
    ring.classList.toggle("is-label", !!text);
    dot.classList.toggle("is-label", !!text);
    ring.classList.toggle("is-hover", !text && !!hot);
    ring.classList.toggle("is-hidden", !!input);
    dot.classList.toggle("is-hidden", !!input);
  });
})();

renderCart();
