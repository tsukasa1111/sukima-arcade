'use strict';

const $ = selector => document.querySelector(selector);
const receipt = $('#receipt');
const input = $('#custom');
const choices = $('#choices');
const currency = amount => '¥' + amount.toLocaleString('ja-JP');
const base = [
  ['今日も生きてる', 1000],
  ['自分をほめにきた', 390],
];
const menu = [
  ['ベッドから出た', 500, `
    <path d="M5 39V10q3-4 6 0v22h30v7M5 33h36"/>
    <circle class="shade" cx="17" cy="21" r="6"/>
    <path class="color" d="M24 29V16h11q6 0 6 7v6Z"/>
    <path class="line" d="M31 8V4M38 11l4-4"/>`],
  ['水を飲んだ', 150, `
    <path d="M10 10h28l-4 31H14Z"/>
    <path class="color" d="M12 23q6-5 12-1t12-1l-2 20H14Z"/>
    <path class="line" d="M19 29l.6 5M39 4l3 3M42 4l-3 3"/>`],
  ['顔を洗った', 300, `
    <circle class="shade" cx="23" cy="25" r="15"/>
    <path class="line" d="M14 23l5 1-5 2m17-3-5 1 5 2M21 31q2 2 4 0"/>
    <path d="M9 18a5 5 0 1 1 2-9 5 5 0 0 1 10-2 6 6 0 1 1 1 11Z"/>
    <path class="color" d="M39 7q-9 13 0 13t0-13ZM7 30q-8 12 0 12t0-12Z"/>`],
  ['ごはんを食べた', 800, `
    <path class="line" d="M23 20 39 4M28 22 45 10"/>
    <path d="M7 24q-1-9 6-9 2-6 9-3 8-1 9 5 8 0 8 7Z"/>
    <path class="color" d="M4 23h38q-1 12-14 15l1 4H17l1-4Q6 35 4 23Z"/>
    <path class="line" d="M12 28l4 4M14 19l2-1M21 16l2 1"/>`],
  ['外に出た', 1200, `
    <circle class="shade" cx="24" cy="24" r="12"/>
    <path class="line" d="M24 3v5m0 32v5M3 24h5m32 0h5M9 9l4 4m22 22 4 4M9 39l4-4m22-22 4-4M19 20v2m10-2v2m-9 5q4 6 8 0"/>`],
  ['返信した', 880, `
    <rect x="4" y="13" width="40" height="28" rx="4"/>
    <path class="shade" d="M6 15l18 14 18-14q-1-2-5-2H11q-4 0-5 2Z"/>
    <path class="line" d="M7 38l12-12m22 12L29 26"/>
    <path class="color" d="M24 22Q8 12 17 7q4-2 7 2 3-4 7-2 9 5-7 15Z"/>`],
  ['家事をした', 1500, `
    <path class="shade" d="M16 8q8 10 16 0l12 7-5 10-5-3v19H14V22l-5 3-5-10Z"/>
    <path class="line" d="M24 29v-5h7v5q-3 5-7 0ZM6 3v6m-3-3h6m32 26v8m-4-4h8"/>`],
  ['仕事・勉強した', 3000, `
    <rect x="7" y="8" width="34" height="26" rx="3"/>
    <path class="color" d="M3 34h42l-3 6H6Z"/>
    <path class="shade" d="M24 14l2 4 5 1-4 4 1 5-4-2-5 2 1-5-4-4 5-1Z"/>`],
  ['ひと休みした', 700, `
    <path class="line" d="M33 17q11-2 10 5-1 8-11 7M5 39h35M15 11q-4-3 0-7M24 11q-4-3 0-7"/>
    <path class="color" d="M6 16h28q-1 19-14 19T6 16Z"/>
    <path class="line" d="M12 22q0 3 3 5"/>`],
  ['お風呂に入った', 1100, `
    <path d="M6 25a5 5 0 1 1 3-9 7 7 0 0 1 13-2q4-1 5 4l5 7Z"/>
    <path class="shade" d="M27 26q-6-4-4-10l4 2q-2-13 9-11 5 2 5 7l4 2-4 2q-1 6-6 8Z"/>
    <circle class="dark" cx="36" cy="13" r=".7"/>
    <path d="M12 38l-2 4m26-4 2 4"/>
    <path class="color" d="M5 25h38q-3 14-12 14H17Q8 39 5 25Z"/>
    <path d="M4 25h40"/>`],
  ['親切にした', 2525, `
    <path class="color" d="M24 42Q-5 20 8 11q9-6 16 4 7-10 16-4 13 9-16 31Z"/>
    <path class="line" d="M12 19q0-4 4-4M17 23v2m14-2v2m-10 3q3 4 6 0"/>`],
  ['よく寝た', 1800, `
    <path class="shade" d="M22 5a18 18 0 1 0 20 23q-21 4-20-23Z"/>
    <path class="line" d="M12 23q3 4 6 0m1 7q3 4 6 0"/>
    <path class="color" d="M35 5l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/>`],
];

const picked = new Set();
const extras = new Set();
const num = n => String(n).padStart(2, '0');
const date = new Date();
const day = date.getFullYear() + '/' + num(date.getMonth() + 1) + '/' + num(date.getDate());
const dayLabel = day + ' (' + '日月火水木金土'[date.getDay()] + ')';
const fileName = 'erai-' + day.replaceAll('/', '') + '.png';
let total = 0;
let copyText = '';
let currentRows = [];
let imageBlob = null;
let version = 0;

menu.forEach(([name, , drawing], index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-pressed', 'false');
  button.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true">${drawing}</svg>`;
  button.append(name);
  button.addEventListener('click', () => {
    if (picked.has(index)) picked.delete(index);
    else picked.add(index);
    button.setAttribute('aria-pressed', String(picked.has(index)));
    update();
  });
  choices.append(button);
});

function redrawExtras() {
  const list = $('#custom-list');
  list.replaceChildren();
  extras.forEach(name => {
    const li = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', name + 'を削除');
    button.textContent = name;
    button.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5L19 19M5 19L19 5"/></svg>');
    button.addEventListener('click', () => {
      const target = li.nextElementSibling?.firstChild || li.previousElementSibling?.firstChild || input;
      extras.delete(name);
      li.remove();
      update();
      target.focus({preventScroll: true});
    });
    li.append(button);
    list.append(li);
  });
}

const segmenter = typeof Intl.Segmenter === 'function' && new Intl.Segmenter('ja', {granularity: 'grapheme'});
$('form').addEventListener('submit', event => {
  event.preventDefault();
  const name = input.value.replace(/[\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim();
  const length = Array.from(segmenter ? segmenter.segment(name) : name).length;
  let error = '';
  if (!name || !/[^\p{C}\p{M}\s]/u.test(name)) error = '追加したいことを入力してね。';
  else if (length > 12 || name.length > 150) error = '12文字以内で入力してね。';
  else if (currentRows.some(([label]) => label === name)) error = 'その項目はもうレシートに入っているよ。';
  else if (extras.size >= 5) error = '自由に追加できるのは5件までです。';
  $('#error').textContent = error;
  input.setAttribute('aria-invalid', String(!!error));
  if (error) {
    input.focus();
    return;
  }
  const matching = menu.findIndex(([label]) => name === label);
  if (matching !== -1) {
    choices.children[matching].click();
  } else {
    extras.add(name);
    redrawExtras();
    update();
  }
  input.value = '';
});
input.addEventListener('input', () => {
  $('#error').textContent = '';
  input.removeAttribute('aria-invalid');
});

$('.reset').addEventListener('click', () => {
  picked.clear();
  extras.clear();
  input.value = '';
  input.removeAttribute('aria-invalid');
  $('#error').textContent = '';
  for (const button of choices.children) button.setAttribute('aria-pressed', 'false');
  redrawExtras();
  update();
  choices.firstChild.focus({preventScroll: true});
});

// Draw the print once at export resolution. The preview uses this same canvas.
const paperWidth = 400;
const scale = 3;
const ink = '#282420';
const stampInk = '#dc422b';
const japanese = '"Hiragino Sans", "Yu Gothic", Meiryo, sans-serif';
const mono = 'Menlo, Consolas, monospace';

function stamp(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.23);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = stampInk;
  ctx.fillStyle = stampInk;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  for (let i = 0; i <= 192; i++) {
    const angle = i * Math.PI / 96;
    const r = 48 + 3.5 * Math.cos(angle * 12);
    ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.arc(0, 0, 40, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 3.7;
  ctx.beginPath();
  ctx.moveTo(-9, -26);
  ctx.lineTo(-9, -20);
  ctx.moveTo(9, -26);
  ctx.lineTo(9, -20);
  ctx.moveTo(-14, -14);
  ctx.quadraticCurveTo(0, -1, 14, -14);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = '900 20px ' + japanese;
  ctx.fillText('えらい', 0, 17);
  ctx.lineWidth = .8;
  ctx.strokeText('えらい', 0, 17);
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('★ ★ ★', 0, 31);
  ctx.restore();
}

function renderPaper(rows, message) {
  const subtotalY = 156 + rows.length * 30;
  const height = subtotalY + 243;
  receipt.width = paperWidth * scale;
  receipt.height = height * scale;
  const ctx = receipt.getContext('2d');
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(400, 0);
  for (let i = 0; i <= 100; i++) ctx.lineTo(400 - i * 4, height - (i % 2) * 4);
  ctx.closePath();
  ctx.clip();
  const paper = ctx.createLinearGradient(0, 0, 0, height);
  paper.addColorStop(0, '#9b9081');
  paper.addColorStop(6 / height, '#e3dac7');
  paper.addColorStop(30 / height, '#fffdf0');
  paper.addColorStop(.56, '#fffdf2');
  paper.addColorStop(1, '#fff9e8');
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 400, height);
  ctx.fillStyle = ctx.strokeStyle = ink;

  function type(text, x, y, size = 18, weight = 600, align = 'left', font = japanese, width = 350) {
    ctx.font = weight + ' ' + size + 'px ' + font;
    ctx.textAlign = align;
    ctx.fillText(text, x, y, width);
  }
  function rule(y, dashed = true) {
    ctx.lineWidth = 1.5;
    ctx.setLineDash(dashed ? [5, 4] : []);
    ctx.beginPath();
    ctx.moveTo(26, y);
    ctx.lineTo(374, y);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  type('えらい商店', 200, 63, 34, 700, 'center');
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.translate(200, 49);
    ctx.scale(dir, 1);
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(101, -7);
    ctx.lineTo(112, -18);
    ctx.moveTo(106, 0);
    ctx.lineTo(124, 0);
    ctx.moveTo(101, 7);
    ctx.lineTo(112, 18);
    ctx.stroke();
    ctx.restore();
  }
  type('E R A I   M A R K E T', 200, 87, 13, 700, 'center', mono);
  type(dayLabel, 27, 123, 16, 600, 'left', mono);
  type('レジ  01', 373, 123, 16, 600, 'right', mono);
  rule(137);
  rows.forEach(([label, amount], i) => {
    type(label, 28, 166 + 30 * i, 18, 600, 'left', japanese, 245);
    type(currency(amount), 372, 166 + 30 * i, 19, 600, 'right', mono);
  });
  rule(subtotalY - 5, false);
  rule(subtotalY - 1, false);
  type('本日のえらい合計', 26, subtotalY + 38, 21, 800, 'left', japanese, 180);
  type(currency(total), 374, subtotalY + 41, 35, 900, 'right', mono, 157);
  rule(subtotalY + 60);
  type(message, 200, subtotalY + 94, 17, 700, 'center');

  // Decorative bars deliberately encode no user information.
  let x = 36;
  let state = 1837;
  while (x < 231) {
    state = state * 16807 % 2147483647;
    const w = 1.1 + (state % 4);
    ctx.fillRect(x, subtotalY + 134, w, 47);
    x += w + 1 + (state % 3);
  }
  type('4 9 0 0 0 0 8 8 8 8 3 9 0', 134, subtotalY + 199, 12, 600, 'center', mono);
  stamp(ctx, 311, subtotalY + 165);
}

function update(initial = false) {
  currentRows = [...base, ...Array.from(picked, index => menu[index]), ...Array.from(extras, name => [name, 888])];
  total = currentRows.reduce((sum, [, amount]) => sum + amount, 0);
  const n = currentRows.length - base.length;
  const message = n === 0 ? 'ここに来ただけでも、えらい。' :
    n < 3 ? '小さな一歩に、はなまるです。' :
    n < 6 ? 'こんなにできた！ 今日は大豊作。' :
    '今日はもう、ゆっくり休んでね。';
  $('#sum').textContent = currency(total);
  $('.reset').hidden = !n;
  $('.manual').hidden = true;
  const summary = '本日のえらい合計 ' + currency(total);
  const items = currentRows.map(([name, amount]) => name + '  ' + currency(amount)).join('\n');
  $('#receipt-text').textContent = [dayLabel, items, summary, message].join('\n');
  $('#error').textContent = '';
  input.removeAttribute('aria-invalid');
  if (!initial) $('#announce').textContent = summary;
  const url = /^https?:$/.test(location.protocol) ? new URL('./', location.href).href : '';
  copyText = [summary, items, message, '#えらいレシート', url].filter(Boolean).join('\n');
  renderPaper(currentRows, message);
  if (!initial && receipt.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    receipt.animate([{transform: 'translateY(-5px)'}, {transform: 'translateY(0)'}], {duration: 170});
  }
  version++;
  imageBlob = null;
  if (canShareFiles) {
    clearTimeout(renderTimer);
    renderTimer = setTimeout(prepareImage, 90);
  }
}

function exportImage() {
  const output = document.createElement('canvas');
  const paperHeight = receipt.height / scale;
  const w = 484;
  const h = paperHeight + 96;
  output.width = w * scale;
  output.height = h * scale;
  const ctx = output.getContext('2d');
  ctx.scale(scale, scale);
  ctx.fillStyle = '#ff854b';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#bd492533';
  for (let y = 0; y < h; y += 7) {
    for (let x = 0; x < w; x += 7) ctx.fillRect(x, y, 1.5, 1.5);
  }
  ctx.save();
  ctx.shadowOffsetX = 5 * scale;
  ctx.shadowOffsetY = 9 * scale;
  ctx.shadowBlur = 12 * scale;
  ctx.shadowColor = '#82312066';
  ctx.drawImage(receipt, 0, 7 * scale, receipt.width, receipt.height - 7 * scale,
    42, 39, 400, paperHeight - 7);
  ctx.restore();
  ctx.fillStyle = ink;
  ctx.font = 'bold 16px ' + japanese;
  ctx.textAlign = 'center';
  ctx.fillText('#えらいレシート', w / 2, h - 22);
  return output;
}

let toastTimer;
function notify(text) {
  const status = $('.status');
  status.textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { status.textContent = ''; }, 2800);
}

const share = $('#share');
let canShareFiles = false;
let renderTimer;
try {
  canShareFiles = !!(navigator.share && navigator.canShare &&
    navigator.canShare({files: [new File([''], fileName, {type: 'image/png'})]}));
} catch { /* Text can still be shared when the browser blocks file sharing. */ }
if (!navigator.share) $('#share span').textContent = '結果をコピー';

function prepareImage() {
  const generation = version;
  const canvas = exportImage();
  canvas.toBlob(blob => {
    if (generation === version) imageBlob = blob;
  }, 'image/png');
}

$('#save').addEventListener('click', () => {
  try {
    const link = document.createElement('a');
    link.href = imageBlob ? URL.createObjectURL(imageBlob) : exportImage().toDataURL('image/png');
    link.download = fileName;
    if (!link.href.startsWith('blob:') && !link.href.startsWith('data:image/png')) throw new Error();
    document.body.append(link);
    link.click();
    link.remove();
    if (link.href.startsWith('blob:')) setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  } catch {
    notify('画像を作成できませんでした。もう一度お試しください。');
  }
});

share.addEventListener('click', async () => {
  if (navigator.share) {
    try {
      const data = {text: copyText, title: 'えらいレシート'};
      if (canShareFiles && imageBlob) {
        data.files = [new File([imageBlob], fileName, {type: 'image/png'})];
      }
      await navigator.share(data);
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(copyText);
    notify('結果をコピーしました');
  } catch {
    $('.manual').hidden = false;
    $('#copy-area').value = copyText;
    $('#copy-area').focus();
    $('#copy-area').select();
  }
});

update(true);
