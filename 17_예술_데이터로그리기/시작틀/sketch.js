// 17강 시작틀 — 1년 365일 가상 기록을 "나이테"처럼 그리기 (p5.js 2.3.4)
// 2.x에서는 파일을 불러올 때 preload() 대신 async setup + await 를 써요.

let 표;          // CSV 전체 (엑셀 표 한 장이라고 생각하면 돼요)
let 하루들 = []; // 한 줄 = 하루

async function setup() {
  createCanvas(900, 900);
  표 = await loadTable('/데이터/날씨기분_2025.csv', ',', 'header');

  for (let i = 0; i < 표.getRowCount(); i++) {
    하루들.push({
      날짜: 표.getString(i, '날짜'),
      기온: 표.getNum(i, '최고기온'),
      비: 표.getNum(i, '강수량'),
      구름: 표.getNum(i, '구름'),
      기분: 표.getNum(i, '기분'),
      걸음: 표.getNum(i, '걸음수'),
    });
  }
  console.log('불러온 날 수:', 하루들.length);
  noLoop();   // 한 번만 그리는 정지 그림
  redraw();   // 파일을 다 읽은 뒤 확실히 한 번 그리기
}

function draw() {
  if (하루들.length === 0) return;   // 아직 파일을 못 읽었으면 기다려요
  background(18, 16, 22);
  translate(width / 2, height / 2);

  // 1월 1일은 가운데 가까이, 12월 31일은 바깥 — 나무 나이테처럼 소용돌이로 감아요
  for (let i = 0; i < 하루들.length; i++) {
    const d = 하루들[i];
    const 각도 = map(i, 0, 하루들.length, 0, TWO_PI * 3) - HALF_PI;
    const 거리 = map(i, 0, 하루들.length, 60, 400);

    // 기온 → 색 (추우면 파랑, 더우면 주황)
    const 차가움 = color(80, 140, 255);
    const 따뜻함 = color(255, 140, 60);
    const 색 = lerpColor(차가움, 따뜻함, map(d.기온, -8, 36, 0, 1, true));
    색.setAlpha(map(d.구름, 0, 100, 230, 90));   // 구름 많은 날은 흐릿하게

    // 걸음 수 → 크기, 기분 → 꽃잎 수
    const 크기 = map(d.걸음, 1000, 14000, 4, 22, true);
    const x = cos(각도) * 거리, y = sin(각도) * 거리;

    noStroke();
    fill(색);
    for (let k = 0; k < d.기분 + 1; k++) {
      const a = TWO_PI * k / (d.기분 + 1);
      circle(x + cos(a) * 크기 * 0.4, y + sin(a) * 크기 * 0.4, 크기 * 0.6);
    }

    // 비 온 날 → 바깥으로 가는 가는 선 (비가 많을수록 길게)
    if (d.비 > 0) {
      stroke(200, 220, 255, 120);
      strokeWeight(1);
      const 길이 = map(d.비, 0, 80, 4, 40, true);
      line(x, y, x + cos(각도) * 길이, y + sin(각도) * 길이);
    }
  }
}

function keyPressed() {
  if (key === 's' || key === 'S') saveCanvas('나의한해', 'png');
}
