// One system drawing per project. Boxes sit on a 3 x 2 grid (column, row).
// `key` is the part that mattered most, and `note` says why.
export const DRAWINGS = {
  growthx: {
    nodes: { files: [0, 0, "Your files"], split: [1, 0, "Split by|paragraph"], embed: [2, 0, "Embed"], ask: [0, 1, "Question"], top: [1, 1, "Closest 3"], llm: [2, 1, "LLM answer"] },
    wires: ["files>split", "split>embed", "embed>top", "ask>top", "top>llm"],
    key: "split", note: "This took it from 14 to 20 out of 20",
  },
  jobfinder: {
    nodes: { boards: [0, 0, "7 job|boards"], rules: [1, 0, "Plain rules"], llm: [2, 0, "LLM score"], cron: [0, 1, "Every|morning"], phone: [1, 1, "Telegram"], top: [2, 1, "Top 5"] },
    wires: ["cron>boards", "boards>rules", "rules>llm", "llm>top", "top>phone"],
    key: "rules", note: "Drops 838 of 1,260 jobs before the LLM",
  },
  resume: {
    nodes: { rows: [0, 0, "962 rows"], dedupe: [1, 0, "Drop copies"], train: [2, 0, "Train"], pdf: [0, 1, "Resume PDF"], model: [1, 1, "Model"], cat: [2, 1, "Job|category"] },
    wires: ["rows>dedupe", "dedupe>train", "train>model", "pdf>model", "model>cat"],
    key: "dedupe", note: "Only 166 were different resumes",
  },
  signs: {
    nodes: { photos: [0, 0, "39,209|photos"], tune: [1, 0, "Tune"], cnn: [2, 0, "CNN"], unseen: [0, 1, "Unseen|photos"], check: [1, 1, "Check"], score: [2, 1, "96.16%"] },
    wires: ["photos>tune", "tune>cnn", "cnn>check", "unseen>check", "check>score"],
    key: "unseen", note: "12,630 photos it never trained on",
  },
  shortener: {
    nodes: { long: [0, 0, "Long URL"], api: [1, 0, "FastAPI"], code: [2, 0, "Unique code"], click: [0, 1, "Click"], go: [1, 1, "Redirect"], db: [2, 1, "Database"] },
    wires: ["long>api", "api>code", "code>db", "db>go", "click>go"],
    key: "code", note: "The database refuses duplicates",
  },
  devops: {
    nodes: { push: [0, 0, "git push"], test: [1, 0, "Tests"], image: [2, 0, "Image"], nginx: [0, 1, "Nginx"], app: [1, 1, "FastAPI"], redis: [2, 1, "Redis"] },
    wires: ["push>test", "test>image", "nginx>app", "app>redis"],
    key: "test", note: "A failing test never becomes an image",
  },
  shop: {
    nodes: { cart: [0, 0, "Cart"], stock: [1, 0, "Stock|check"], pay: [2, 0, "Checkout"], order: [2, 1, "Order"], history: [1, 1, "Order|history"] },
    wires: ["cart>stock", "stock>pay", "pay>order", "order>history"],
    key: "stock", note: "Runs before the order is placed",
  },
  me: {
    nodes: { you: [0, 0.5, "Your|problem"], harsh: [1, 0.5, "Harsh"], out: [2, 0.5, "Working|software"] },
    wires: ["you>harsh", "harsh>out"],
    key: "harsh", note: "In Bengaluru, can start this week",
  },
};

const W = 172, H = 74, COL = [102, 320, 538], ROW = [108, 258];
const NS = "http://www.w3.org/2000/svg";
const el = (tag, attrs, parent) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  parent?.append(e);
  return e;
};
const at = ([c, r]) => [COL[c], ROW[0] + r * (ROW[1] - ROW[0])];

// A box drawn by hand: soft corners and sides that bow a little, never the same twice.
function sketchBox(x, y, seed) {
  const l = x - W / 2, t = y - H / 2, r = x + W / 2, b = y + H / 2, c = 9;
  let s = seed * 7919 + 17;
  const j = () => ((s = (s * 16807) % 2147483647) / 2147483647 - 0.5) * 5;
  return `M${l + c} ${t + j() / 2}Q${x} ${t + j()} ${r - c} ${t + j() / 2}Q${r} ${t} ${r + j() / 2} ${t + c}` +
    `Q${r + j()} ${y} ${r + j() / 2} ${b - c}Q${r} ${b} ${r - c} ${b + j() / 2}Q${x} ${b + j()} ${l + c} ${b + j() / 2}` +
    `Q${l} ${b} ${l + j() / 2} ${b - c}Q${l + j()} ${y} ${l + j() / 2} ${t + c}Q${l} ${t} ${l + c - 5} ${t - 1}`;
}

// Straight wires between neighbours, a step down and across for the rest.
function route(a, b) {
  const [ax, ay] = at(a), [bx, by] = at(b);
  if (ay === by) {
    const d = Math.sign(bx - ax);
    return [`M${ax + d * W / 2} ${ay}H${bx - d * (W / 2 + 9)}`, bx - d * W / 2, by, d > 0 ? 0 : 180];
  }
  const d = Math.sign(by - ay), mid = (ay + by) / 2;
  const across = ax === bx ? "" : `V${mid}H${bx}`;
  return [`M${ax} ${ay + d * H / 2}${across}V${by - d * (H / 2 + 9)}`, bx, by - d * H / 2, d > 0 ? 90 : 270];
}

export function drawSystem(svg, name) {
  const { nodes, wires, key, note } = DRAWINGS[name];
  svg.replaceChildren();
  svg.classList.remove("draw");
  svg.setAttribute("aria-label", "System drawing: " + wires.map(w => w.split(">").map(n => nodes[n][2].replace("|", " ")).join(" to ")).join(", ") + ". " + note + ".");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  wires.forEach((w, i) => {
    const [from, to] = w.split(">");
    const [d, x, y, turn] = route(nodes[from], nodes[to]);
    el("path", { d, class: "wire", pathLength: 1 }, svg);
    el("path", { d: "M0 0-12-7V7Z", transform: `translate(${x} ${y}) rotate(${turn})`, class: "tip" }, svg);
    if (!still) {
      const dot = el("circle", { r: 6, class: "packet", opacity: 0 }, svg);
      const t = { dur: "4.5s", begin: "indefinite", repeatCount: "indefinite" };
      const a = i / wires.length, b = (i + 0.9) / wires.length;
      const move = el("animateMotion", { ...t, path: d, calcMode: "linear", keyPoints: "0;0;1;1", keyTimes: `0;${a};${b};1` }, dot);
      const fade = el("animate", { ...t, attributeName: "opacity", values: "0;1;0;0", keyTimes: `0;${a};${b};1`, calcMode: "discrete" }, dot);
      setTimeout(() => { if (dot.isConnected) { move.beginElement(); fade.beginElement(); } }, 900);
    }
  });

  Object.entries(nodes).forEach(([id, n], i) => {
    const [x, y] = at(n), g = el("g", { class: id === key ? "node key" : "node", style: `--i:${i}` }, svg);
    el("path", { d: sketchBox(x, y, i + name.length) }, g);
    const lines = n[2].split("|");
    lines.forEach((line, k) => { el("text", { x, y: y + 7 + (k - (lines.length - 1) / 2) * 23 }, g).textContent = line; });
  });

  // The note, joined to the part it is about.
  const [kx, ky] = at(nodes[key]), up = nodes[key][1] < 1;
  const ny = up ? 32 : 336, half = note.length * 5.3;
  const nx = Math.min(Math.max(kx, half + 14), 640 - half - 14);
  el("path", { d: up ? `M${kx} ${ky - H / 2}V${ny + 11}` : `M${kx} ${ky + H / 2}V${ny - 22}`, class: "lead" }, svg);
  el("text", { x: nx, y: ny, class: "mark" }, svg).textContent = note;

  void svg.getBoundingClientRect();
  svg.classList.add("draw");
}
