"use strict";

const $ = id => document.getElementById(id);
const goal = 5000;
const storageKey = "sukima.five.best-ms.v1";
const seconds = ms => (ms / 1000).toFixed(3);
const race = $("race");
const share = $("share");
let started = null;
let frame;
let best = Infinity;
let summary = "";
let noticeTimeout;

try {
  const saved = localStorage.getItem(storageKey);
  if (saved && /^\d+$/.test(saved) && Number.isSafeInteger(Number(saved))) best = Number(saved);
} catch { /* Keep the session record if storage is unavailable. */ }

function showBest() {
  $("best").textContent = Number.isFinite(best) ? seconds(best) + " 秒" : "記録なし";
}
showBest();

// Seven-segment display, painted only when the corresponding digit changes.
const paths = [
  "M5 3 9 0H57L61 3 50 14H16Z",
  "M63 5 66 9V45L59 52 52 45V16Z",
  "M59 56 66 63V99L63 103 52 92V63Z",
  "M5 105 16 94H50L61 105 57 108H9Z",
  "M7 56 14 63V92L3 103 0 99V63Z",
  "M3 5 14 16V45L7 52 0 45V9Z",
  "M9 54 16 47H50L57 54 50 61H16Z"
];
const marks = ["012345","12","01346","01236","1256","02356","023456","012","0123456","012356"];
marks["-"] = "6";
const segments = paths.map(path => '<path d="' + path + '"/>').join("");
const board = $("digits");
let last = "";
function render(value) {
  if (value === last) return;
  if (last.length !== value.length) {
    board.setAttribute("viewBox", "0 0 " + (value.length * 76 - 38) + " 108");
    let x = 12;
    board.innerHTML = [...value].map(character => {
      const shape = character === "."
        ? '<rect fill="currentColor" y="93" width="15" height="15" rx="1"/>'
        : segments;
      const group = '<g transform="translate(' + x + ' 0) skewX(-6)">' + shape + '</g>';
      x += character === "." ? 26 : 76;
      return group;
    }).join("");
  }
  for (let i = 0; i < value.length; i++) {
    if (value[i] === "." || (value.length === last.length && value[i] === last[i])) continue;
    const parts = board.children[i].children;
    for (let j = 0; j < parts.length; j++) {
      parts[j].setAttribute("fill", marks[value[i]].includes(j) ? "currentColor" : "#242443");
    }
  }
  last = value;
  $("time").textContent = value === "-.---" ? "計測中" : value + "秒";
}
render("0.000");

function tick() {
  const elapsed = performance.now() - started;
  if (elapsed >= 1000) {
    render("-.---");
    return;
  }
  render(seconds(Math.floor(elapsed)));
  frame = requestAnimationFrame(tick);
}

function titleFor(error) {
  if (error === 0) return "5秒の天才";
  if (error <= 10) return "人間原子時計";
  if (error <= 50) return "ミリ秒の魔術師";
  if (error <= 100) return "時を操る達人";
  if (error <= 250) return "体内時計のエース";
  if (error <= 500) return "リズムの名手";
  if (error <= 1000) return "惜しい！あと一息";
  if (error <= 2000) return "のびしろの星";
  return "時空の旅人";
}

function begin(now) {
  started = now;
  document.body.classList.remove("close");
  document.body.dataset.state = "running";
  $("signal").textContent = "RUN";
  $("action").textContent = "ストップ";
  $("result").hidden = share.hidden = true;
  $("instructions").hidden = false;
  $("notice").textContent = "";
  summary = "";
  tick();
}

function end(now) {
  cancelAnimationFrame(frame);
  const elapsed = Math.round(now - started);
  started = null;
  const error = Math.abs(elapsed - goal);
  const gap = !error ? "誤差0.000秒！ぴったり！" :
    seconds(error) + (elapsed < goal ? "秒速い！" : "秒遅い！");
  const rank = titleFor(error);
  const improved = error < best;
  document.body.classList.toggle("close", error <= 100);
  if (improved) {
    best = error;
    showBest();
    try { localStorage.setItem(storageKey, String(best)); } catch { /* Session only. */ }
  }
  render(seconds(elapsed));
  document.body.dataset.state = "result";
  $("signal").textContent = improved ? "NEW BEST" : "FINISH";
  $("action").textContent = "もう一度";
  $("rank").textContent = rank;
  $("gap").textContent = gap;
  $("spoken").textContent = "記録" + seconds(elapsed) + "秒。" + (improved ? "自己ベスト更新。" : "");
  $("instructions").hidden = true;
  $("result").hidden = share.hidden = false;
  summary = "⏱️ 5秒の天才｜" + seconds(elapsed) + "秒でストップ！\n" +
    gap + " 称号は「" + rank + "」\n感覚で5.000秒、狙える？ #5秒の天才";
}

function press() {
  const now = performance.now();
  if (started === null) begin(now);
  else end(now);
}

// Handle the press itself, independent of how long the finger stays down.
race.addEventListener("pointerdown", event => {
  if (event.isPrimary && event.button === 0) press();
});
race.addEventListener("click", event => {
  if (event.detail === 0 || !window.PointerEvent) press();
});
document.addEventListener("keydown", event => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing || $("copy-box").open) return;
  if (event.target !== document.body && event.target !== race) return;
  if (event.key === " " || event.code === "Space" || event.key === "Enter") {
    event.preventDefault();
    if (!event.repeat) press();
  }
});

share.addEventListener("click", async () => {
  $("notice").textContent = "";
  const text = summary;
  const url = new URL("./", location.href).href;
  if (navigator.share) {
    try {
      await navigator.share({title:"5秒の天才", text, url});
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }
  if (summary !== text) return;
  const full = text + "\n" + url;
  try {
    await navigator.clipboard.writeText(full);
    if (summary !== text) return;
    $("notice").textContent = "結果とリンクをコピーしました";
    clearTimeout(noticeTimeout);
    noticeTimeout = setTimeout(() => $("notice").textContent = "", 2800);
  } catch {
    if (summary !== text) return;
    const dialog = $("copy-box");
    const field = dialog.querySelector("textarea");
    field.value = full;
    dialog.showModal();
    field.focus();
    field.select();
  }
});
