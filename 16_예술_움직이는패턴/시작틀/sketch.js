// 16강 시작틀 — 10초 동안 돌고 다시 처음과 똑같아지는 루프 (p5.js 2.3.4)
// 쇼츠 배경용 세로 화면(9:16). 저장은 GIF로 하고, mp4는 ffmpeg로 바꿔요.

const 초당장수 = 30;          // 플립북을 1초에 30장 넘겨요
const 루프초 = 10;            // 10초에 한 바퀴
const 전체장수 = 초당장수 * 루프초;   // = 300장

let 모드 = 1;                 // 1: 숨 쉬는 고리, 2: 흐르는 입자(흐름장)
let 입자들 = [];

function setup() {
  createCanvas(540, 960);     // 쇼츠 세로 비율의 절반 크기 (mp4로 바꿀 때 2배로 키워요)
  pixelDensity(1);            // GIF가 너무 커지지 않게
  frameRate(초당장수);
  for (let i = 0; i < 600; i++) 입자들.push(createVector(random(width), random(height)));
}

function draw() {
  if (모드 === 1) 숨쉬는고리();
  else 흐르는입자();
}

// ── 모드 1: 고리 모양이 noise(부드러운 무작위)로 꿈틀거려요 ──
// 시간을 "원 위를 한 바퀴 도는 점"으로 바꾸면 300장째가 0장째와 똑같아져서 끊김 없이 돌아요.
function 숨쉬는고리() {
  background(12, 14, 30);
  const 각도 = TWO_PI * (frameCount % 전체장수) / 전체장수;
  const tx = cos(각도) * 0.8, ty = sin(각도) * 0.8;   // 시간의 원

  noFill();
  for (let r = 0; r < 14; r++) {
    stroke(120 + r * 9, 160, 255 - r * 10, 170);
    strokeWeight(2);
    beginShape();
    for (let a = 0; a < TWO_PI; a += 0.05) {
      const n = noise(cos(a) + 1 + tx, sin(a) + 1 + ty, r * 0.15);
      const 반지름 = 40 + r * 9 + n * 90;
      vertex(width / 2 + cos(a) * 반지름, height / 2 + sin(a) * 반지름);
    }
    endShape(CLOSE);
  }
}

// ── 모드 2: 흐름장 — 바닥에 보이지 않는 바람 지도가 있고, 입자가 그 바람을 타요 ──
// (이 모드는 완벽한 루프는 아니에요. 도전 미션에서 다뤄요.)
function 흐르는입자() {
  background(12, 14, 30, 18);   // 반투명 배경 = 지나간 자국이 천천히 사라짐
  stroke(255, 200, 140, 220);
  strokeWeight(2.5);
  for (const p of 입자들) {
    const 방향 = noise(p.x * 0.004, p.y * 0.004, frameCount * 0.003) * TWO_PI * 2;
    p.x += cos(방향) * 1.5;
    p.y += sin(방향) * 1.5;
    if (p.x < 0 || p.x > width || p.y < 0 || p.y > height) p.set(random(width), random(height));
    point(p.x, p.y);
  }
}

function keyPressed() {
  if (key === '1') 모드 = 1;
  if (key === '2') { 모드 = 2; background(12, 14, 30); }
  if (key === 'g' || key === 'G') saveGif('루프', 루프초);   // 10초 녹화 → 다운로드 폴더에 루프.gif
  if (key === 's' || key === 'S') saveCanvas('한장면', 'png');
}
