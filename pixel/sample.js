// An original 128 × 96 pixel illustration for the camera's sample roll.
function drawSample() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 96;
  const c = canvas.getContext('2d');
  const rect = (x,y,w,h,color) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const cloud = (x,y,n) => {
    const white = '#fffef1';
    rect(x,y,n,4,'#b7ecff');
    rect(x+2,y-1,n-4,4,white);
    rect(x+9,y-5,n-15,6,white);
    rect(x+13,y-8,10,7,white);
    rect(x+16,y-10,5,7,white);
    rect(x+4,y-3,9,4,white);
    rect(x+2,y+5,8,1,'#d6fbff');
  };
  const ink = '#282449';
  const cream = '#fff6ce';
  const fur = '#fa9c39';
  const shade = '#df6336';
  const snow = '#fff8df';
  let seed = 1357;
  const roll = n => (seed = seed * 16807 % 2147483647) % n;
  rect(0,0,128,96,'#53b9ff');
  rect(0,17,128,24,'#63c9ff');
  rect(0,32,128,14,'#8bddff');
  rect(0,42,128,12,'#b6f4ff');
  cloud(8,25,41);
  cloud(78,19,39);
  cloud(58,31,35);
  cloud(-13,10,32);
  for (const [x,y] of [[47,12],[56,7],[99,30]]) {
    rect(x,y,2,1,ink);
    rect(x+2,y+1,2,1,ink);
    rect(x+4,y,2,1,ink);
  }
  for (let x=0;x<128;x+=2) {
    const h=Math.floor(7 + 6*Math.cos(x/10) + roll(3));
    rect(x,51-h,2,h,'#548bc6');
    if (x<41 || x>91) rect(x,51-Math.floor(h*.51)-roll(5),2,18,'#238e89');
  }
  for (let x=0;x<129;x+=5) {
    const height = roll(9)+3;
    rect(x,53-height,4,height,cream);
    rect(x-1,53-height,6,1,roll(2)?'#b95e65':ink);
    rect(x+2,55-height,1,2,'#3a7ca1');
    rect(x,52,4,1,'#377984');
  }
  rect(0,53,128,23,'#1ba5ce');
  rect(0,55,128,16,'#4cd7dd');
  for (let i=0;i<130;i++) rect(roll(128),53+roll(20),1+roll(5),1,roll(2)?'#b2fded':'#238bc7');
  for (const [x,y] of [[25,62],[100,57],[10,55]]) {
    rect(x,y,8,1,ink);
    rect(x+2,y+1,5,1,'#e5553c');
    for(let i=0;i<5;i++)rect(x+4-i,y-5+i,i+1,1,snow);
  }
  // Wide timber window ledge.
  rect(0,74,128,22,ink);
  rect(0,76,128,19,'#f69966');
  rect(0,76,128,1,cream);
  for(let i=0;i<70;i++)rect(roll(128),78+roll(17),roll(8)+1,1,roll(2)?'#d67654':'#ffc286');
  rect(0,87,128,2,'#a34346');
  rect(0,89,128,1,'#ffbf88');
  rect(41,82,48,2,'#a34346');
  // Cat paws, cheeks and ears, mirrored around x=64.
  function pair(x,y,w,h,color) {
    rect(x,y,w,h,color);
    rect(128-x-w,y,w,h,color);
  }
  pair(44,67,20,14,ink);
  pair(46,69,18,10,fur);
  pair(49,68,15,12,snow);
  pair(50,79,14,2,ink);
  pair(42,74,13,9,ink);
  pair(40,76,16,5,ink);
  pair(43,76,10,5,snow);
  pair(42,77,12,3,snow);
  pair(46,79,1,2,shade);
  pair(50,79,1,2,shade);
  pair(39,43,25,21,ink);
  pair(37,48,27,11,ink);
  pair(40,34,13,16,ink);
  pair(42,29,7,6,ink);
  pair(44,27,3,4,ink);
  for (let i=0;i<6;i++) pair(48+i*2,29+i*2,3,12,ink);
  pair(52,37,12,5,ink);
  pair(42,61,22,5,ink);
  pair(46,65,18,4,ink);
  pair(53,68,11,3,ink);
  pair(42,36,11,11,fur);
  pair(44,31,5,6,fur);
  for (let i=0;i<5;i++) pair(47+i*2,31+i*2,3,9,fur);
  pair(44,36,4,8,'#ee7372');
  pair(47,39,5,6,'#ee7372');
  pair(41,45,23,17,fur);
  pair(39,49,25,9,fur);
  pair(43,43,21,7,fur);
  pair(51,40,13,4,fur);
  pair(57,39,7,4,fur);
  pair(44,61,20,3,snow);
  pair(47,64,17,3,snow);
  pair(53,66,11,3,snow);
  pair(42,57,22,5,snow);
  pair(55,40,3,6,shade);
  pair(62,39,2,8,shade);
  pair(59,52,5,8,snow);
  pair(62,49,2,5,snow);
  pair(48,50,6,8,ink);
  pair(47,52,8,4,ink);
  pair(49,51,2,2,'white');
  pair(45,58,7,3,'#ff9880');
  pair(35,58,6,1,ink);
  pair(33,57,3,1,ink);
  pair(35,63,6,1,ink);
  pair(32,64,3,1,ink);
  pair(33,68,4,1,ink);
  pair(37,67,3,1,ink);
  pair(61,57,3,2,ink);
  pair(63,58,1,4,ink);
  pair(59,61,4,2,ink);
  pair(57,60,2,2,ink);
  pair(65,76,1,3,'#d8896b');
  rect(59,71,10,2,'#e64843');
  rect(62,72,4,4,ink);
  rect(63,73,2,2,'#ffdc3f');
  // Foreground leaves.
  for(const [x,y] of [[1,1],[7,12],[18,6],[104,3],[116,10],[119,21]]) {
    for(let i=0;i<6;i++) {
      rect(x+roll(15)-6,y+roll(10)-4,8,5,roll(2)?'#1f664f':'#369761');
      rect(x+roll(15)-6,y+roll(10)-4,4,2,'#8bcb4a');
    }
  }
  return canvas;
}
