// ====== CONFIGURACIÓN ======
// WhatsApp con lada de México (52) + número a 10 dígitos
const WHATSAPP = "525645844467";
const FACEBOOK = "https://www.facebook.com/profile.php?id=61596286282877";

const PRODUCTS = [
  { id: "megabox",   group: null,     name: "Mega Box",                   desc: "14 piezas (8 boneles y 6 alitas) con papas y un postre", price: 200 },
  { id: "alitas-p",  group: "papas",  name: "Alitas con papas",           desc: "6 u 8 piezas con papas a la francesa", price: 90 },
  { id: "boneles-p", group: "papas",  name: "Boneles con papas",          desc: "8 piezas con papas a la francesa", price: 110 },
  { id: "tenders-p", group: "papas",  name: "Tenders con papas",          desc: "2 piezas con papas a la francesa", price: 110 },
  { id: "alitas-s",  group: "solos",  name: "Alitas solas",               desc: "Bañadas en la salsa que elijas", price: 50 },
  { id: "boneles-s", group: "solos",  name: "Boneles solos",              desc: "Bañados en la salsa que elijas", price: 60 },
  { id: "tenders-s", group: "solos",  name: "Tenders solos",              desc: "Empanizados y crujientes", price: 70 },
  { id: "papas",     group: "extras", name: "Papas a la francesa",        desc: "Orden sola", price: 50 },
  { id: "postre",    group: "extras", name: "Postre",                     desc: "Para cerrar con algo dulce", price: 15 },
];

// Cada salsa tiene su color: se usa en la franja, en los vasitos y en el pedido
const SALSAS = [
  { name: "BBQ",              color: "#4a1e0e" },
  { name: "Tamarindo",        color: "#8a4b1f" },
  { name: "Mr. Wings",        color: "#c8231b" },
  { name: "Naranja Chipotle", color: "#e0621a" },
  { name: "Mango Habanero",   color: "#f3a41b" },
  { name: "Ranch",            color: "#f1ede0" },
  { name: "Mezcal",           color: "#8f8a3a" },
  { name: "Blue Cheese",      color: "#b9cbd3" },
  { name: "Xhot",             color: "#7d0a0e" },
  { name: "Sriracha",         color: "#e4361e" },
];

// ====== UTILIDADES ======
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const money = (n) => "$" + n.toLocaleString("es-MX");
const restart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

// ====== RENDER ======
for (const p of PRODUCTS) {
  if (!p.group) continue;
  const li = document.createElement("li");
  li.className = "item";
  li.innerHTML = `
    <div>
      <div class="item__row">
        <h4>${p.name}</h4>
        <span class="item__dots" aria-hidden="true"></span>
        <span class="item__price">${money(p.price)}</span>
      </div>
      <p>${p.desc}</p>
    </div>
    <button class="add" type="button" data-add="${p.id}" aria-label="Agregar ${p.name}">+</button>`;
  $("#list-" + p.group).appendChild(li);
}

$$(".stripe").forEach((s) => {
  s.innerHTML = SALSAS.map((x, i) => `<span style="--c:${x.color};--i:${i}"></span>`).join("");
});

$("#cups").innerHTML = SALSAS.map((s) => `
  <li><button class="cup" type="button" data-salsa="${s.name}" aria-pressed="false" style="--c:${s.color}">
    <span class="cup__dish" aria-hidden="true"></span><strong>${s.name}</strong>
  </button></li>`).join("");

$("#salsaChips").innerHTML = SALSAS.map((s) =>
  `<button type="button" data-salsa="${s.name}" aria-pressed="false" style="--c:${s.color}">${s.name}</button>`).join("");

// ====== LINKS ======
const waBase = `https://wa.me/${WHATSAPP}`;
$$("[data-wa]").forEach((a) => {
  a.href = `${waBase}?text=${encodeURIComponent("Hola Alitas MOAK, quiero hacer un pedido")}`;
});
$$("[data-fb]").forEach((a) => (a.href = FACEBOOK));
$("#year").textContent = new Date().getFullYear();

// La franja del hero se "sirve" una sola vez al cargar
requestAnimationFrame(() => document.body.classList.add("is-ready"));

// ====== AVISO ======
let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 1800);
}

// ====== PEDIDO ======
const cart = {}; // id -> cantidad
const chosen = new Set();
const total = () => PRODUCTS.reduce((t, p) => t + (cart[p.id] || 0) * p.price, 0);

function renderCart() {
  const items = PRODUCTS.filter((p) => cart[p.id]);
  const count = items.reduce((n, p) => n + cart[p.id], 0);
  $("#cartCount").textContent = count;
  $("#cartCountTop").textContent = count;
  $("#barTotal").textContent = money(total());
  $("#cartTotal").textContent = money(total());
  $("#bar").hidden = count === 0 || !$("#sheet").hidden;
  $("#cartEmpty").hidden = items.length > 0;
  $("#cartList").innerHTML = items.map((p) => `
    <li class="line">
      <span class="line__name">${p.name}</span>
      <span class="qty">
        <button type="button" data-dec="${p.id}" aria-label="Quitar uno de ${p.name}">−</button>
        <span>${cart[p.id]}</span>
        <button type="button" data-inc="${p.id}" aria-label="Agregar uno de ${p.name}">+</button>
      </span>
      <span class="line__sub">${money(cart[p.id] * p.price)}</span>
    </li>`).join("");
}

document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-add]");
  if (!btn) return;
  const id = btn.dataset.add;
  cart[id] = (cart[id] || 0) + 1;
  restart(btn, "ok");
  $("#formMsg").textContent = "";
  renderCart();
  restart($("#cartCount"), "bump");
  restart($("#cartCountTop"), "bump");
  toast(`${PRODUCTS.find((p) => p.id === id).name} agregado`);
});

// Salsas: los vasitos y los chips del pedido están sincronizados
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-salsa]");
  if (!b) return;
  const s = b.dataset.salsa;
  const on = !chosen.has(s);
  on ? chosen.add(s) : chosen.delete(s);
  $$(`[data-salsa="${s}"]`).forEach((el) => el.setAttribute("aria-pressed", on));
  if (b.classList.contains("cup")) toast(on ? `${s} anotada en tu pedido` : `${s} quitada`);
});

$("#cartList").addEventListener("click", (e) => {
  const inc = e.target.closest("[data-inc]");
  const dec = e.target.closest("[data-dec]");
  if (inc) cart[inc.dataset.inc]++;
  if (dec && --cart[dec.dataset.dec] <= 0) delete cart[dec.dataset.dec];
  renderCart();
});

// ====== COMANDA (panel) ======
const sheet = $("#sheet");
let lastFocus = null;
function openSheet() {
  lastFocus = document.activeElement;
  sheet.hidden = false;
  document.body.style.overflow = "hidden";
  renderCart();
  $(".ticket__x").focus();
}
function closeSheet() {
  if (sheet.hidden) return;
  sheet.hidden = true;
  document.body.style.overflow = "";
  renderCart();
  lastFocus?.focus();
}
$("#bar").addEventListener("click", openSheet);
$("#topCart").addEventListener("click", openSheet);
sheet.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeSheet(); });
document.addEventListener("keydown", (e) => {
  if (sheet.hidden) return;
  if (e.key === "Escape") closeSheet();
  if (e.key === "Tab") { // mantener el foco dentro del panel
    const f = [...sheet.querySelectorAll("button, input, a[href]")].filter((el) => el.offsetParent);
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

$("#sendOrder").addEventListener("click", () => {
  const items = PRODUCTS.filter((p) => cart[p.id]);
  const msg = $("#formMsg");
  if (!items.length) {
    msg.textContent = "Agrega al menos un producto del menú para enviar tu pedido.";
    return;
  }
  msg.textContent = "";
  const lines = [
    "Hola Alitas MOAK, quiero hacer un pedido:",
    "",
    ...items.map((p) => `• ${cart[p.id]} x ${p.name} — ${money(cart[p.id] * p.price)}`),
    "",
    `*Total: ${money(total())}*`,
  ];
  if (chosen.size) lines.push(`Salsas: ${[...chosen].join(", ")}`);
  const name = $("#fName").value.trim();
  const addr = $("#fAddr").value.trim();
  const notes = $("#fNotes").value.trim();
  if (name) lines.push(`Nombre: ${name}`);
  if (addr) lines.push(`Dirección: ${addr}`);
  if (notes) lines.push(`Notas: ${notes}`);
  window.open(`${waBase}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
});

renderCart();
