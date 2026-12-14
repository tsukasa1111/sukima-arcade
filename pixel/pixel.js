'use strict';
const $ = selector => document.querySelector(selector);
const canvas = $('#preview');
const ctx = canvas.getContext('2d',{willReadFrequently:true});
const sample = drawSample();
let source = sample;
let palette = 'full';
let dots = 96;
let shape = 'icon';
let offset = {x: .5, y: .5};
let drag = null;
let timer;

const palettes = {
  retro: ['203d40','497955','9bb653','e3ee92'],
  sunset: ['281942','462465','8d3779','ce5385','ff8555','ffab65','ffda8b','fff1ca'],
  soda: ['0a153c','153269','2251a4','378dda','3cb9d5','60dcd6','aff0df','efffea'],
};
for (const key of Object.keys(palettes)) {
  palettes[key] = palettes[key].map(color => color.match(/../g).map(x => parseInt(x,16)));
}

function notify(text) {
  $('#status').textContent = text;
  clearTimeout(timer);
  timer = setTimeout(() => { $('#status').textContent = ''; }, 2400);
}

function area() {
  const side = Math.min(source.width, source.height);
  const w = shape === 'icon' ? side : source.width;
  const h = shape === 'icon' ? side : source.height;
  return {w,h,x:(source.width-w)*offset.x,y:(source.height-h)*offset.y};
}

function refresh() {
  const {w,h,x,y} = area();
  const long = Math.max(w,h);
  canvas.width = Math.max(1, Math.round(w*dots/long));
  canvas.height = Math.max(1, Math.round(h*dots/long));
  canvas.style.width = 100*w/long + '%';
  canvas.style.height = 100*h/long + '%';
  ctx.fillStyle = '#fff';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source,x,y,w,h,0,0,canvas.width,canvas.height);
  if (palettes[palette]) {
    const frame = ctx.getImageData(0,0,canvas.width,canvas.height);
    const data = frame.data;
    const colors = palettes[palette];
    for (let i=0;i<data.length;i+=4) {
      const light = (data[i]*.299 + data[i+1]*.587 + data[i+2]*.114)/255;
      const idx = Math.floor(Math.max(0,Math.min(.999,(light-.5)*1.08+.5))*colors.length);
      data.set(colors[idx],i);
    }
    ctx.putImageData(frame,0,0);
  }
  const movable = shape === 'icon' && source.width !== source.height;
  canvas.classList.toggle('movable',movable);
  canvas.tabIndex = movable ? 0 : -1;
  canvas.setAttribute('aria-label',(source === sample ? '海辺の猫' : '選んだ写真') + 'のドット絵' +
    (movable ? '。矢印キーで切り抜き位置を調整できます。' : ''));
  $('#hint').hidden = !movable || source === sample;
  $('#restore').hidden = source === sample;
  $('#kind').hidden = source !== sample;
  $('#dims').textContent = canvas.width + ' × ' + canvas.height + ' px';
  $('#pick span').textContent = source === sample ? '写真を選ぶ' : 'ほかの写真を選ぶ';
}

function makePNG() {
  const result = document.createElement('canvas');
  const {w,h} = area();
  const long = Math.max(w,h);
  const size = dots * Math.ceil(1536/dots);
  result.width = Math.max(1,Math.round(w*size/long));
  result.height = Math.max(1,Math.round(h*size/long));
  const context = result.getContext('2d');
  context.imageSmoothingEnabled = false;
  context.drawImage(canvas,0,0,result.width,result.height);
  return result;
}

for (const group of document.querySelectorAll('fieldset')) {
  for (const button of group.querySelectorAll('button')) {
    button.onclick = () => {
      for (const item of group.querySelectorAll('button')) item.setAttribute('aria-pressed', String(item===button));
      if (button.dataset.palette) palette = button.dataset.palette;
      if (button.dataset.dots) dots = Number(button.dataset.dots);
      if (button.dataset.shape) shape = button.dataset.shape;
      refresh();
    };
  }
}

const clamp = t => Math.min(1, Math.max(0,t));
canvas.addEventListener('pointerdown', event => {
  if (!canvas.classList.contains('movable') || event.button !== 0) return;
  canvas.setPointerCapture(event.pointerId);
  drag = {id:event.pointerId, x:event.clientX, y:event.clientY, start:offset};
});
canvas.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId) return;
  const {w,h} = area();
  const scale = w/canvas.getBoundingClientRect().width;
  offset = {
    x: w < source.width ? clamp(drag.start.x-(event.clientX-drag.x)*scale/(source.width-w)) : .5,
    y: h < source.height ? clamp(drag.start.y-(event.clientY-drag.y)*scale/(source.height-h)) : .5
  };
  refresh();
});
canvas.addEventListener('lostpointercapture', () => { drag = null; });
canvas.addEventListener('keydown', event => {
  if (!canvas.classList.contains('movable') || !event.key.startsWith('Arrow')) return;
  event.preventDefault();
  const delta = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -.05 : .05;
  const key = source.width > source.height ? 'x':'y';
  offset[key] = clamp(offset[key]+delta);
  refresh();
});

function setSource(value) {
  source = value;
  offset = {x:.5,y:.5};
  refresh();
}

$('#pick').onclick = () => $('#file').click();
$('#restore').onclick = () => {
  $('#error').textContent = '';
  setSource(sample);
  $('#pick').focus({preventScroll:true});
};
$('#file').onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  $('#error').textContent = '';
  const image = new Image();
  const url = URL.createObjectURL(file);
  $('#pick').disabled = $('#restore').disabled = true;
  try {
    if (!/^image\/(png|jpeg|webp|avif|gif|hei[cf])$/i.test(file.type)) throw Error();
    image.src = url;
    await image.decode();
    const longest = Math.max(image.naturalWidth, image.naturalHeight);
    if (!longest) throw Error();
    const buffer = document.createElement('canvas');
    const scale = Math.min(1,2048/longest);
    buffer.width = Math.max(1,Math.round(image.naturalWidth*scale));
    buffer.height = Math.max(1,Math.round(image.naturalHeight*scale));
    const context = buffer.getContext('2d');
    context.imageSmoothingQuality = 'high';
    context.drawImage(image,0,0,buffer.width,buffer.height);
    setSource(buffer);
  } catch {
    $('#error').textContent = '読み込めませんでした。JPEG、PNGなど別の画像を選んでください。';
  } finally {
    URL.revokeObjectURL(url);
    $('#pick').disabled = $('#restore').disabled = false;
  }
};
attachExport(makePNG, 'dot-photo.png', notify);
refresh();
