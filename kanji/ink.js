'use strict';
const $=s=>document.querySelector(s);
const page=$('#page'), ctx=page.getContext('2d'),pad=$('#pad'),letter=$('#letter'),caption=$('#caption'),year=$('#year');
const themes=[
 ['#fffbed','#171e1c','#d33820','#c69a4b'],['#122545','#fff6df','#c99755','#ffdc86'],
 ['#ffe6df','#432237','#c94257','#ac775c'],['#e1f0db','#13352a','#5c9065','#8d7027']
];
const stamp='"Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif';
const now=new Date().getFullYear();
for(let y=now+1;y>=now-10;y--)year.add(new Option(y+'年',y,y===now,y===now));
let theme=0,pen=false,pointer=null,lines=[],current=null,blob=null,snapshot=0;
const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('ja',{granularity:'grapheme'}):null;
function split(s){return segmenter?Array.from(segmenter.segment(s),g=>g.segment):Array.from(s)}
const glyph=()=>split(letter.value.trim())[0]||'';
function word(text,x,y,size,color,weight=600,font=stamp,max=900){
 ctx.fillStyle=color;
 ctx.font=weight+' '+size+'px '+font;
 ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillText(text,x,y,max);
}
function dot(x,y,r,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
const sheet=document.createElement('canvas');
sheet.width=1080; sheet.height=1260;
function paper(){
 const [bg,ink,vermillion,gold]=themes[theme];
 ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1260);
 let seed=28;
 function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
 for(let i=0;i<22000;i++){
   ctx.fillStyle=i%2?'#6546280d':'#ffffff12';
   ctx.fillRect(rand()*1080,rand()*1260,rand()*9,1+rand()*2);
 }
 ctx.strokeStyle=gold;ctx.lineWidth=3;ctx.strokeRect(28,28,1024,1204);
 ctx.globalAlpha=0.2;
 dot(722,489,285,vermillion);
 ctx.globalAlpha=0.34;
 for(let i=0;i<10;i++){
  ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(157,733,95+i*13,-.63,1.94);ctx.stroke();
 }
 ctx.globalAlpha=0.8;
 for(let i=0;i<86;i++){
  const x=i%2?90+rand()*315:691+rand()*292;
  const y=i%2?556+rand()*343:203+rand()*293;
  ctx.save();ctx.translate(x,y);ctx.rotate(rand()*3);ctx.fillStyle=gold;ctx.fillRect(0,0,2+rand()*9,2+rand()*11);ctx.restore();
 }
 ctx.globalAlpha=1;
 word('わ た し の 一 字',540,120,38,ink,650);
 ctx.fillStyle=gold;ctx.fillRect(85,120,231,2);ctx.fillRect(764,120,231,2);
 ctx.save();ctx.translate(940,965);ctx.rotate(-.09);
 ctx.fillStyle=vermillion;ctx.fillRect(-49,-48,98,96);
 ctx.strokeStyle=bg;ctx.lineWidth=2;ctx.strokeRect(-43,-42,86,84);
 word('一',0,-17,40,bg,800);word('字',0,17,40,bg,800);ctx.restore();
 sheet.getContext('2d').drawImage(page,0,0);
}
function stroke(pts){
 const color=themes[theme][1];ctx.fillStyle=color;
 for(let i=0;i<pts.length;i++){
  const p=pts[i],p0=pts[i-1]||p;
  const steps=Math.max(1,Math.ceil(Math.hypot(p.x-p0.x,p.y-p0.y)/4));
  for(let j=1;j<=steps;j++){
   const f=j/steps;
   dot(p0.x+(p.x-p0.x)*f,p0.y+(p.y-p0.y)*f,p0.r+(p.r-p0.r)*f,color);
  }
 }
}
function render(){
 const [,ink,,gold]=themes[theme];
 ctx.drawImage(sheet,0,0);
 if(pen)lines.forEach(stroke);
 else word(glyph(),540,643,722,ink,800,stamp,833);
 word(split(caption.value).slice(0,18).join(''),540,1080,43,ink,600,stamp,900);
 word(year.value,540,1175,52,ink,600,'Georgia,serif');
 ctx.fillStyle=gold;ctx.fillRect(389,1174,68,2);ctx.fillRect(623,1174,68,2);
 pad.classList.toggle('empty',!lines.length);
 $('#undo').disabled=$('#clear').disabled=!lines.length;
 const error=split(caption.value).length>18?'ひとことは18文字以内で入力してください。':!pen&&split(letter.value.trim()).length!==1?'一文字だけ入力してください。':'';
 $('#error').textContent=error;
 const disabled=!!error||(pen&&!lines.length);
 $('#save').disabled=$('#share').disabled=disabled;
 $('#manual').hidden=true;
 $('#notice').textContent='入力内容は端末の中だけで画像にします。';
 page.setAttribute('aria-label',year.value+'年の一字　'+(pen?'手書き':glyph())+'　'+caption.value);
 document.querySelectorAll('#ideas button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===glyph()));
 document.querySelectorAll('#colors button').forEach((b,i)=>b.setAttribute('aria-pressed',String(theme===i)));
 const n=++snapshot;blob=null;
 if(!disabled&&!current)page.toBlob(b=>{if(n===snapshot)blob=b},'image/png');
}
for(const char of '挑変旅愛推休笑幸'){
 const b=document.createElement('button');b.textContent=char;
 b.onclick=()=>{letter.value=char;render()};$('#ideas').append(b);
}
for(const btn of document.querySelectorAll('#mode button')){
 btn.onclick=()=>{
  pen=btn.dataset.mode==='pen';
  $('#type').hidden=pen;
  $('#tip').hidden=pad.hidden=$('#drawing').hidden=!pen;
  document.querySelectorAll('#mode button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
  render();
  if(pen&&innerWidth<771)page.scrollIntoView({block:'center'});
 };
}
document.querySelectorAll('#colors button').forEach((b,i)=>{b.onclick=()=>{theme=i;paper();render()}});
[letter,caption,year].forEach(node=>node.addEventListener('input',render));
letter.addEventListener('focus',()=>letter.select());
function add(e){
 const box=page.getBoundingClientRect();
 const x=Math.max(120,Math.min(960,(e.clientX-box.left)*1080/box.width));
 const y=Math.max(210,Math.min(993,(e.clientY-box.top)*1260/box.height));
 const prev=current.at(-1);
 const speed=prev?Math.hypot(prev.x-x,prev.y-y)/Math.max(2,e.timeStamp-prev.t):0;
 const r=prev?.r*.5+(10+24/(1+.27*speed))*.5||12;
 const point={x,y,t:e.timeStamp,r};current.push(point);
 stroke(prev?[prev,point]:[point]);
}
pad.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||pointer!==null||e.button!==0)return;
 pointer=e.pointerId;pad.setPointerCapture(pointer);current=[];lines.push(current);
 pad.classList.remove('empty');add(e);
});
pad.addEventListener('pointermove',e=>{if(pointer===e.pointerId)add(e)});
function finish(e){if(e.pointerId!==pointer)return;pointer=null;current=null;render()}
for(const event of ['pointerup','lostpointercapture','pointercancel'])pad.addEventListener(event,finish);
$('#undo').onclick=()=>{lines.pop();render()};
$('#clear').onclick=()=>{lines=[];render()};
$('#save').onclick=()=>{
 const a=document.createElement('a');a.href=page.toDataURL();a.download='ichiji-'+year.value+'.png';a.click();
 $('#notice').textContent='画像を開いたときは、長押しでも保存できます。';
};
$('#share').onclick=async()=>{
 const title='わたしの一字';
 const text=year.value+'年の一字'+(pen?'を筆で書きました。':'は「'+glyph()+'」。')+(caption.value?' '+caption.value:'')+' #わたしの一字';
 const url=new URL('./',location.href).href;
 if(navigator.share){
  try{
   const data={title,text,url};
   if(blob&&navigator.canShare){
    const files=[new File([blob],'ichiji.png',{type:'image/png'})];
    if(navigator.canShare({files}))data.files=files;
   }
   await navigator.share(data);return;
  }catch(e){if(e.name==='AbortError')return}
 }
 const copy=text+'\n'+url;
 try{await navigator.clipboard.writeText(copy);$('#notice').textContent='文とリンクをコピーしました。画像は保存して添付できます。'}
 catch{const field=$('#manual');field.hidden=false;field.value=copy;field.select();$('#notice').textContent='文とリンクを選択してコピーしてください。'}
};
paper();render();
