// 18강 시작틀 — 소리에 반응하는 그림 (p5.js 2.3.4 + 브라우저 기본 Web Audio)
// 소리 분석은 p5.sound 대신 브라우저에 원래 들어 있는 Web Audio로 해요. (README의 '알아 둘 것' 참고)

// ▼ 내 음악으로 바꾸려면 이 한 줄만 고치세요 (예: '/결과/내음악.mp3')
const 음악파일 = '/소리/테스트비트.mp3';

// ───────── 소리 도우미 (여기는 안 고쳐도 돼요) ─────────
let 오디오판, 분석기, 주파수칸, 파형칸, 음악, 지금소스 = '없음';

function 오디오준비() {
  if (오디오판) return;
  오디오판 = new AudioContext();
  분석기 = 오디오판.createAnalyser();
  분석기.fftSize = 1024;                 // 소리를 512칸짜리 막대(낮은음→높은음)로 쪼개요
  분석기.smoothingTimeConstant = 0.6;    // 0~1, 클수록 부드럽고 작을수록 톡톡 튀어요
  분석기.minDecibels = -60;              // 이보다 작은 소리는 0으로 (예민함 조절 손잡이)
  분석기.maxDecibels = -10;              // 이보다 큰 소리는 1로
  주파수칸 = new Uint8Array(분석기.frequencyBinCount);
  파형칸 = new Uint8Array(분석기.fftSize);
}

function 음악켜기() {
  오디오준비();
  if (!음악) {
    음악 = new Audio(음악파일);
    음악.loop = true;
    오디오판.createMediaElementSource(음악).connect(분석기);
    분석기.connect(오디오판.destination);  // 스피커로도 내보내기
  }
  오디오판.resume();
  음악.paused ? 음악.play() : 음악.pause();
  지금소스 = '음악';
}

// 도전 미션용: 마이크 (브라우저가 허락을 물어보면 '내가 직접' 허용)
async function 마이크켜기() {
  오디오준비();
  const 흐름 = await navigator.mediaDevices.getUserMedia({ audio: true });
  if (음악) 음악.pause();
  오디오판.createMediaStreamSource(흐름).connect(분석기);  // 스피커로는 안 내보내요 (삐— 소리 방지)
  오디오판.resume();
  지금소스 = '마이크';
}

// 0~1 사이 숫자로 돌려줘요. 구간: '낮음'(쿵), '중간'(목소리·멜로디), '높음'(치익)
function 소리세기(구간 = '전체') {
  if (!분석기) return 0;
  분석기.getByteFrequencyData(주파수칸);
  const 범위 = { 낮음: [1, 5], 중간: [5, 100], 높음: [100, 400], 전체: [1, 400] }[구간];
  let 합 = 0;
  for (let i = 범위[0]; i < 범위[1]; i++) 합 += 주파수칸[i];
  return 합 / (범위[1] - 범위[0]) / 255;
}
// ───────── 소리 도우미 끝 ─────────

function setup() {
  createCanvas(800, 800);
  pixelDensity(1);
}

function draw() {
  background(10, 10, 20, 60);            // 반투명 = 잔상이 남아요
  const 쿵 = 소리세기('낮음');
  const 멜로디 = 소리세기('중간');
  const 치익 = 소리세기('높음');

  translate(width / 2, height / 2);
  noFill();

  // 낮은음(쿵) → 가운데 원이 크게 부풀어요
  stroke(255, 90, 120);
  strokeWeight(4);
  circle(0, 0, 100 + 쿵 * 500);

  // 중간음 → 꽃잎 고리가 돌며 길어져요
  stroke(120, 200, 255, 200);
  strokeWeight(2);
  for (let i = 0; i < 24; i++) {
    const a = TWO_PI * i / 24 + frameCount * 0.005;
    const r1 = 160, r2 = 160 + 멜로디 * 300;
    line(cos(a) * r1, sin(a) * r1, cos(a) * r2, sin(a) * r2);
  }

  // 높은음(치익) → 바깥에 반짝이 점이 흩뿌려져요
  noStroke();
  fill(255, 240, 180, 200);
  for (let i = 0; i < 치익 * 80; i++) {
    const a = random(TWO_PI), r = random(250, 380);
    circle(cos(a) * r, sin(a) * r, random(2, 5));
  }

  resetMatrix();
  fill(200);
  textSize(14);
  text(`소스: ${지금소스}  쿵 ${쿵.toFixed(2)}  중간 ${멜로디.toFixed(2)}  치익 ${치익.toFixed(2)}`, 12, height - 14);
}

function mousePressed() { 음악켜기(); }   // 브라우저는 '클릭한 뒤에만' 소리를 내게 해 줘요

function keyPressed() {
  if (key === 'm' || key === 'M') 마이크켜기();
  if (key === 's' || key === 'S') saveCanvas('소리그림', 'png');
}
