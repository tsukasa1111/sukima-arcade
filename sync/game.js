'use strict';

// Invitation links are versioned. Keep the order of published sets and choices stable.
const decks = [
  [
    ['一生食べるなら？','カレー','ラーメン'],
    ['ふたりで遊びに行くなら？','水族館','遊園地'],
    ['ペットと話せるなら？','犬と話す','猫と話す'],
    ['毎日届くとうれしいのは？','焼きたてパン','季節のフルーツ'],
    ['ひとつだけ手に入るなら？','空を飛ぶ力','瞬間移動する力'],
    ['海辺で見るなら？','朝日','夕日'],
    ['おそろいにするなら？','スニーカー','キーホルダー'],
    ['休日がもう1日増えるなら？','毎週水曜が休み','毎週月曜が休み']
  ],
  [
    ['週末、一緒に行くなら？','森でキャンプ','海でバーベキュー'],
    ['好きなだけ食べるなら？','おすし','焼き肉'],
    ['旅先で泊まるなら？','温泉旅館','高層ホテル'],
    ['遠出のおともは？','好きな曲を流す','ずっとおしゃべり'],
    ['テーマパークで並ぶなら？','絶叫マシン','限定スイーツ'],
    ['ふたりでお店を開くなら？','小さなカフェ','古本屋さん'],
    ['知らない街を歩くなら？','地図で下調べ','気の向くまま'],
    ['ひと晩だけ泊まれるなら？','お城','天文台']
  ],
  [
    ['ひとつだけできるなら？','時間を止める','姿を消す'],
    ['異世界で出会うなら？','話せるドラゴン','歌う人魚'],
    ['家に一部屋足せるなら？','映画館','大きな図書室'],
    ['一瞬で上手になるなら？','絵を描く','楽器を弾く'],
    ['毎朝テーブルにあるなら？','大きなおにぎり','ふわふわの卵サンド'],
    ['タイムマシンで行くなら？','恐竜の時代','100年後の街'],
    ['ひとつだけ魔法を使うなら？','部屋が片付く','料理ができあがる'],
    ['一日だけ小さくなるなら？','花の上で昼寝','お菓子の家を探検']
  ],
  [
    ['映画を観ながら食べるなら？','塩ポップコーン','キャラメル味'],
    ['一年中楽しめるなら？','桜が咲く春','紅葉の秋'],
    ['夜空に見たいのは？','流れ星','大きな花火'],
    ['お祭りで最初に寄るなら？','たこ焼き屋台','りんご飴屋台'],
    ['ふたりで出るなら？','クイズ大会','のど自慢大会'],
    ['どっちの席に座りたい？','窓ぎわ','通路側'],
    ['ずっと無料になるなら？','アイスクリーム','ドーナツ'],
    ['ふたりの思い出を残すなら？','動画を撮る','写真を撮る']
  ]
];

const $ = id => document.getElementById(id);
const options = [...document.querySelectorAll('.choice')];
const count = 8;
const base = location.href.split(/[?#]/)[0];
let deck, player, first, answers, matches, stage, lock;

function randomDeck(avoid) {
  if (avoid === undefined) return Math.floor(Math.random() * decks.length);
  return (avoid + 1 + Math.floor(Math.random() * (decks.length-1))) % decks.length;
}

const hex = n => n.toString(16).padStart(2,'0');
// Simple error detection for broken links, not encryption. Each bit represents one choice.
const checksum = (d,mask) => hex((mask * 97 + d * 47 + 109) % 256);
function invitation() {
  const bits = first.reduce((mask,b,i) => mask | (b << i),0);
  return base + '#v1-' + deck + '-' + hex(bits) + '-' + checksum(deck,bits);
}

function openLink() {
  const invite = /^#v1-([0-9])-([0-9a-f]{2})-([0-9a-f]{2})$/.exec(location.hash);
  const replay = /^#q1-([0-9])$/.exec(location.hash);
  if (invite && decks[+invite[1]]) {
    const mask = parseInt(invite[2],16);
    if (checksum(+invite[1],mask) === invite[3]) {
      deck = +invite[1];
      first = Array.from({length:count},(_,i) => (mask >> i) & 1);
      show('invite');
      return;
    }
  }
  deck = replay && decks[+replay[1]] ? +replay[1] : randomDeck();
  show('home');
}

function show(id) {
  stage = id;
  clearTimeout(lock);
  for (const section of document.querySelectorAll('section')) section.hidden = section.id !== id;
  $('status').textContent = '';
  $('fallback').hidden = true;
  $('fallback').value = '';
  if (id === 'results' || id === 'pass') {
    $(id).querySelector('.share-row').after($('feedback'));
  }
  if (id !== 'quiz') $(id).querySelector('h2')?.focus({preventScroll:true});
  window.scrollTo(0,0);
}

function begin(who) {
  player = who;
  answers = [];
  if (player === 1) first = [];
  show('quiz');
  ask();
}

function ask() {
  const n = answers.length;
  const [prompt, a, b] = decks[deck][n];
  $('player').textContent = player + '人目';
  $('number').textContent = (n+1) + ' / ' + count;
  $('progress').replaceChildren(...Array.from({length:count},(_,i) => {
    const part = document.createElement('span');
    if (i <= n) part.className = 'done';
    return part;
  }));
  $('question').textContent = prompt;
  $('question').focus({preventScroll:true});
  $('back').disabled = n === 0;
  // Suppress the second event of an accidental double-tap on the previous question.
  clearTimeout(lock);
  options.forEach((button,i) => {
    button.querySelector('span').textContent = i === 0 ? a : b;
    button.disabled = true;
  });
  lock = setTimeout(() => options.forEach(button => button.disabled = false), 210);
}

function pick(option) {
  if (stage !== 'quiz' || options[option].disabled) return;
  answers.push(option);
  if (answers.length < count) {
    ask();
  } else if (player === 1) {
    first = answers.slice();
    $('send').hidden = !navigator.share;
    show('pass');
  } else {
    finish();
  }
}

function finish() {
  matches = first.filter((choice,i) => choice === answers[i]).length;
  $('total').textContent = matches;
  $('verdict').textContent = matches === count ? 'ぴったり！ 以心伝心のふたり' :
    matches >= 6 ? '息ぴったりのふたり！' : matches >= 3 ? '似ているところ、発見！' :
    matches === 0 ? 'まさかの全問すれ違い！' : 'ちがいを楽しむふたり！';
  $('list').replaceChildren();
  decks[deck].forEach(([prompt,...choices],i) => {
    const row = document.createElement('li');
    const question = document.createElement('p');
    question.textContent = (i+1) + '. ' + prompt;
    const same = first[i] === answers[i];
    const mark = document.createElement('b');
    mark.textContent = same ? '一致' : '別々';
    if (same) mark.className = 'same';
    question.append(mark);
    const pair = document.createElement('div');
    pair.className = 'answers';
    [first[i],answers[i]].forEach((index,n) => {
      const col = document.createElement('div');
      const title = document.createElement('small');
      title.textContent = (n+1) + '人目';
      col.append(title,choices[index]);
      pair.append(col);
    });
    row.append(question,pair);
    $('list').append(row);
  });
  $('shareResult').textContent = navigator.share ? '結果をシェア' : '結果をコピー';
  show('results');
}

async function share(kind) {
  const inPass = stage === 'pass';
  const url = inPass ? invitation() : base + '#q1-' + deck;
  const text = inPass ? 'ふたりの一致度 🍒\n同じ8問に答えて、何問そろうか見てみよう！' :
    'ふたりの一致度 🍒 ' + matches + ' / 8問一致！\n同じお題で遊んでみる？ #ふたりの一致度';
  $('status').textContent = '';
  $('fallback').hidden = true;
  if (kind === 'send' && navigator.share) {
    try {
      await navigator.share({title:'ふたりの一致度',text,url});
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  const copy = inPass ? url : text + '\n' + url;
  try {
    await navigator.clipboard.writeText(copy);
    $('status').textContent = inPass ? '招待リンクをコピーしました。' : '結果とリンクをコピーしました。';
  } catch {
    $('status').textContent = '下の文を選択してコピーしてください。';
    $('fallback').value = copy;
    $('fallback').hidden = false;
    $('fallback').select();
  }
}

function another() {
  if (location.hash) history.replaceState(null,'',location.pathname + location.search);
  deck = randomDeck(deck);
  begin(1);
}

$('start').onclick = () => begin(1);
$('join').onclick = $('handoff').onclick = () => begin(2);
options.forEach((button,i) => button.onclick = () => pick(i));
$('back').onclick = () => {
  if (stage === 'quiz' && answers.length) {
    answers.pop();
    ask();
  }
};
$('copy').onclick = () => share('copy');
$('send').onclick = $('shareResult').onclick = () => share('send');
$('another').onclick = $('again').onclick = another;
window.addEventListener('hashchange',openLink);
openLink();
