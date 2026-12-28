import { FACTS, search } from "./search.js";

// Where each fact sits on the map. Worked out once from the similarity between
// facts, so facts that share words sit close together.
const POS = [[255,303],[255,420],[339,235],[184,141],[152,489],[467,104],[149,289],[74,240],[60,353],[445,405],[459,508],[525,423],[118,144],[89,402],[400,71],[498,295],[470,210],[540,195],[580,336],[355,485],[249,50],[304,119],[346,548],[230,550]];

const $ = s => document.querySelector(s);
const svg = (tag, attrs) => {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  return el;
};

const map = $("#map"), rays = $("#rays"), names = $("#names"), dots = $("#dots");
const hits = $("#hits"), input = $("#q"), marker = $("#marker");

const points = POS.map(([cx, cy], i) => {
  const c = svg("circle", { cx, cy, r: 7, class: "pt" });
  const t = svg("title", {});
  t.textContent = FACTS[i][0];
  c.append(t);
  dots.append(c);
  return c;
});

function draw(results) {
  rays.replaceChildren();
  names.replaceChildren();
  map.classList.remove("on");
  points.forEach(p => { p.classList.remove("hit"); p.setAttribute("r", 7); });
  marker.style.opacity = results.length ? 1 : 0;
  if (!results.length) return;

  // The question lands between its matches, nearer to the stronger ones.
  const sum = results.reduce((s, r) => s + r.score, 0);
  let x = 0, y = 0;
  for (const r of results) { x += POS[r.i][0] * r.score / sum; y += POS[r.i][1] * r.score / sum; }
  if (results.length === 1) { x += x > 320 ? -110 : 110; y += y > 300 ? -70 : 70; }
  marker.style.transform = `translate(${x}px,${y}px)`;

  const placed = [];
  for (const { i } of [...results].sort((a, b) => POS[a.i][1] - POS[b.i][1])) {
    const [px, py] = POS[i];
    points[i].classList.add("hit");
    points[i].setAttribute("r", 11);
    rays.append(svg("line", { x1: x, y1: y, x2: px, y2: py, class: "ray", pathLength: 1 }));
    const above = py < y;
    let ly = above ? py - 22 : py + 36;
    while (placed.some(p => Math.abs(p - ly) < 28)) ly += above ? -28 : 28;
    placed.push(ly);
    const label = svg("text", { x: Math.min(Math.max(px, 120), 520), y: ly, "text-anchor": "middle" });
    label.textContent = FACTS[i][0];
    names.append(label);
  }
  void map.getBoundingClientRect();
  map.classList.add("on");
}

function show(results) {
  hits.replaceChildren();
  if (!results.length) {
    const li = document.createElement("li");
    li.className = "none";
    li.innerHTML = "<h2>No match on this page</h2><p>This search only knows what is written here. Try “backend”, “internship” or “computer vision”, or email me the question.</p>";
    hits.append(li);
    return;
  }
  for (const { i } of results) {
    const [title, body, href, label] = FACTS[i];
    const li = document.createElement("li"), h = document.createElement("h2"), p = document.createElement("p"), a = document.createElement("a");
    h.textContent = title; p.textContent = body; a.textContent = label; a.href = href;
    li.append(h, p, a);
    hits.append(li);
  }
}

function ask(question) {
  const results = search(question);
  draw(results);
  show(results);
}

$("#ask").addEventListener("submit", e => {
  e.preventDefault();
  if (input.value.trim()) ask(input.value);
  else input.focus();
});
document.querySelectorAll("[data-q]").forEach(b => b.addEventListener("click", () => {
  input.value = b.dataset.q;
  ask(b.dataset.q);
}));
ask(input.value);

// 962 rows in the resume dataset, 166 of them unique.
const cv = $("#rows"), ctx = cv.getContext("2d");
const COLS = 74, STEP = 20;
cv.width = COLS * STEP; cv.height = Math.ceil(962 / COLS) * STEP;
for (let n = 0; n < 962; n++) {
  ctx.fillStyle = n < 166 ? "#FFE14A" : "#6A71F7";
  ctx.fillRect((n % COLS) * STEP, Math.floor(n / COLS) * STEP, 14, 14);
}

// Road signs, each drawn at the size of its F1 score (outputs/classification_report.json).
const F1 = [0.99,0.98,0.98,0.96,0.98,0.94,0.89,0.95,0.96,0.98,0.98,0.95,0.97,0.99,1,0.99,0.99,0.99,0.93,0.98,0.82,0.83,0.97,0.94,0.95,0.95,0.88,0.48,0.95,0.98,0.84,0.97,1,0.99,1,0.96,0.95,0.98,0.98,0.97,0.94,0.89,0.96];
F1.forEach((f, n) => {
  const i = document.createElement("i");
  i.style.cssText = `--x:${n % 9};--y:${Math.floor(n / 9)};--f:${f}`;
  $("#signgrid").append(i);
});
