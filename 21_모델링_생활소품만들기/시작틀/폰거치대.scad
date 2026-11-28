// ============================================
// 각도 조절 폰 거치대 (파라메트릭 시작틀)
// 옆에서 본 모양(옆모습)을 그린 다음, 폭만큼 위로 밀어 올려요.
// 그래서 파일을 열면 거치대가 "옆으로 누운" 모습이에요.
// 이렇게 누워서 출력하면 서포트(받침대)가 하나도 필요 없어요.
// 단위: mm
// ============================================

// ---------- 설정 (여기만 고쳐요) ----------
angle       = 65;   // 폰이 기대는 각도 (바닥 기준, 40~80도)
phone_thick = 11;   // 폰 두께 (케이스 포함!, 자로 잰 값)
clearance   = 0.6;  // 여유 틈 (폰이 쏙 들어가도록 더하는 값)
width       = 60;   // 거치대 폭 (mm)
wall        = 4;    // 벽 두께 (mm, 1.2 이상. 거치대는 3~4 추천)
lip_h       = 12;   // 앞턱 높이 (폰이 미끄러지지 않게 막는 턱)
back_len    = 90;   // 등받이 길이 (mm)
upright     = false; // true 로 바꾸면 세운 모습으로 보여요 (출력은 false 추천)

// ---------- 계산 (보통은 안 고쳐요) ----------
assert(angle >= 40 && angle <= 80, "angle 은 40~80 사이로 해 주세요");
assert(wall >= 1.2, "wall 은 1.2mm 이상이어야 튼튼해요");

// 폰이 기울어져 있으면 바닥에서 차지하는 폭이 두께보다 넓어져요.
gap      = phone_thick / sin(angle) + clearance;
pivot    = [wall + gap, wall];                       // 등받이가 시작하는 점
top      = [pivot[0] + back_len * cos(angle),
            pivot[1] + back_len * sin(angle)];       // 등받이 끝 점
base_len = top[0] + 20;                              // 바닥 길이 (넘어지지 않게 자동 계산)

// ---------- 부품 (모두 2D 옆모습) ----------
module base()  { square([base_len, wall]); }          // 바닥판
module lip()   { square([wall, lip_h]); }             // 앞턱

// 등받이: 긴 막대를 angle 만큼 세워요. 두께는 뒤쪽으로 붙여서 폰 자리를 침범하지 않게 해요.
module back_rest() {
    translate(pivot)
        rotate(angle)
            translate([0, -wall])
                square([back_len, wall]);
}

// 버팀대: 등받이 끝과 바닥 뒤쪽을 잇는 삼각형 테두리 (속은 비워서 재료 절약)
module brace() {
    tri = [pivot, top, [base_len, wall]];
    difference() {
        polygon(tri);
        offset(delta = -wall) polygon(tri);
    }
}

module profile() {
    union() { base(); lip(); back_rest(); brace(); }
}

// ---------- 조립 ----------
module stand() {
    linear_extrude(height = width) profile();
}

if (upright) {
    rotate([90, 0, 0]) stand();   // 보기용: 실제로 책상에 놓인 모습
} else {
    stand();                      // 출력용: 옆으로 누운 모습
}

echo(str("바닥 길이 = ", base_len, " mm, 높이 = ", top[1], " mm, 폰 자리 폭 = ", gap, " mm"));
