import { FACTS, search } from "./search.js?v=3";
import { drawSystem } from "./drawings.js?v=3";

const $ = s => document.querySelector(s);
const make = (tag, text) => { const e = document.createElement(tag); e.textContent = text; return e; };
const input = $("#q"), answer = $("#answer"), board = $("#drawing");

function show(results) {
  answer.replaceChildren();
  if (!results.length) {
    drawSystem(board, "me");
    answer.append(
      make("h2", "I haven’t built that yet"),
      make("p", "Nothing on this page matches those words. Tell me about it and I’ll say honestly whether I can help."),
    );
    const mail = make("a", "Email me the problem");
    mail.href = "mailto:agnihotri231104@gmail.com?subject=" + encodeURIComponent("A problem for you: " + input.value);
    const row = make("div", ""); row.className = "links"; row.append(mail);
    answer.append(row);
    return;
  }
  const [title, body, href, label, , drawing] = FACTS[results[0].i];
  drawSystem(board, drawing);
  const row = make("div", ""), link = make("a", label);
  row.className = "links"; link.href = href; row.append(link);
  for (const r of results.slice(1)) {
    const b = make("button", FACTS[r.i][0]);
    b.type = "button";
    b.addEventListener("click", () => show([r, ...results.filter(x => x !== r)]));
    row.append(b);
  }
  answer.append(make("h2", title), make("p", body), row);
}

function ask(text, scroll) {
  show(search(text));
  // On a phone the drawing is below the box, so bring the answer into view.
  if (scroll && innerWidth <= 960) $("#board").scrollIntoView({ block: "nearest" });
}

$("#ask").addEventListener("submit", e => {
  e.preventDefault();
  if (!input.value.trim()) return input.focus();
  input.blur();
  ask(input.value, true);
});
document.querySelectorAll("[data-q]").forEach(b => b.addEventListener("click", () => {
  input.value = b.dataset.q;
  ask(b.dataset.q, true);
}));
ask(input.value);

// 962 rows in the resume dataset, 166 of them unique.
const cv = $("#rows"), ctx = cv.getContext("2d");
const COLS = 74, STEP = 20;
cv.width = COLS * STEP; cv.height = Math.ceil(962 / COLS) * STEP;
for (let n = 0; n < 962; n++) {
  ctx.fillStyle = n < 166 ? "#4354A4" : "#CFD8F3";
  ctx.fillRect((n % COLS) * STEP, Math.floor(n / COLS) * STEP, 14, 14);
}

// Road signs, each drawn at the size of its F1 score (outputs/classification_report.json).
const F1 = [0.99,0.98,0.98,0.96,0.98,0.94,0.89,0.95,0.96,0.98,0.98,0.95,0.97,0.99,1,0.99,0.99,0.99,0.93,0.98,0.82,0.83,0.97,0.94,0.95,0.95,0.88,0.48,0.95,0.98,0.84,0.97,1,0.99,1,0.96,0.95,0.98,0.98,0.97,0.94,0.89,0.96];
F1.forEach((f, n) => {
  const i = document.createElement("i");
  i.style.cssText = `--x:${n % 9};--y:${Math.floor(n / 9)};--f:${f}`;
  $("#signgrid").append(i);
});
