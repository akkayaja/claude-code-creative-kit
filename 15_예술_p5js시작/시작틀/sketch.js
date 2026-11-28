// 15강 시작틀 — 나만의 도장 (p5.js 2.3.4)
// setup = 종이를 한 번 깔기, draw = 1초에 60번 넘기는 플립북의 한 장

let 종이색;

function setup() {
  createCanvas(800, 800);   // 그림판 크기 (가로, 세로)
  종이색 = color(245, 240, 230);
  background(종이색);
  noLoop();                 // 도장은 클릭할 때만 찍으니 플립북은 멈춰 둬요
}

function draw() {
  // 지금은 비워 둬요. 클릭할 때만 그림이 생겨요.
}

// 도장 하나 = 가운데를 중심으로 꽃잎(모양)을 빙 둘러 찍기
function 도장찍기(x, y) {
  const 꽃잎수 = floor(random(5, 13));   // 매번 조금씩 다른 도장
  const 크기 = random(40, 120);
  const 색 = color(random(180, 230), random(40, 90), random(60, 120), 180);

  push();
  translate(x, y);
  noStroke();
  for (let i = 0; i < 꽃잎수; i++) {
    rotate(TWO_PI / 꽃잎수);
    fill(색);
    ellipse(크기 * 0.5, 0, 크기 * 0.6, 크기 * 0.25);
  }
  fill(255, 230);
  circle(0, 0, 크기 * 0.25);
  pop();
}

function mousePressed() {
  도장찍기(mouseX, mouseY);
}

function keyPressed() {
  if (key === 'r' || key === 'R') background(종이색);
  if (key === 's' || key === 'S') saveCanvas('나만의도장', 'png');
}
