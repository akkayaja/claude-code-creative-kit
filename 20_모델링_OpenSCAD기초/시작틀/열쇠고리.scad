// ============================================
// 이름 열쇠고리 (파라메트릭 시작틀)
// 위쪽 "설정" 숫자만 바꾸면 모양이 따라 바뀌어요.
// 단위는 mm 라고 생각해요. (OpenSCAD 1 = 슬라이서 1mm)
// ============================================

// ---------- 설정 (여기만 고쳐요) ----------
name        = "하늘";      // 새길 글자 (2~4글자 추천)
font_name   = "Apple SD Gothic Neo:style=Bold"; // 맥 기본 한글 글꼴
text_size   = 10;          // 글자 크기 (대략 글자 높이, mm)
mode        = "raised";    // "raised" = 글자가 볼록, "engraved" = 글자가 오목

plate_h     = 18;          // 판 세로 길이 (mm)
plate_t     = 3;           // 판 두께 (mm)
text_t      = 1.2;         // 글자 높이(볼록) 또는 깊이(오목) (mm)
corner_r    = 3;           // 판 모서리 둥글기 (mm)
hole_d      = 4;           // 고리 구멍 지름 (mm)
hole_margin = 5;           // 판 왼쪽 끝 ~ 구멍 중심 거리 (mm)

$fn = 48;                  // 원을 몇 조각으로 그릴지 (클수록 매끈, 느림)

// ---------- 계산 (보통은 안 고쳐요) ----------
// 한글 한 글자는 대략 text_size 의 1.15배 너비로 잡았어요.
plate_w = 2 * hole_margin + hole_d + len(name) * text_size * 1.15 + 4;
// 글자는 구멍 오른쪽 남은 공간의 가운데에 놓아요.
text_x  = (hole_margin + hole_d / 2) / 2;

assert(text_t < plate_t, "text_t 는 plate_t 보다 작아야 해요");

// ---------- 부품 ----------
// 둥근 모서리 판: 작은 사각형을 둥글게 부풀린 뒤 위로 밀어 올리기
module rounded_plate(w, h, t, r) {
    linear_extrude(height = t)
        offset(r = r)
            square([w - 2 * r, h - 2 * r], center = true);
}

// 구멍 뚫린 판: 판 - 원기둥 (빼기)
module plate_with_hole() {
    difference() {
        rounded_plate(plate_w, plate_h, plate_t, corner_r);
        translate([-plate_w / 2 + hole_margin, 0, -1])
            cylinder(d = hole_d, h = plate_t + 2);
    }
}

// 글자: 2D 글자를 h 만큼 위로 밀어 올리기
module label(h) {
    translate([text_x, 0, 0])
        linear_extrude(height = h)
            text(name, size = text_size, font = font_name,
                 halign = "center", valign = "center");
}

// ---------- 조립 ----------
if (mode == "engraved") {
    // 오목: 판에서 글자 모양을 빼기
    difference() {
        plate_with_hole();
        translate([0, 0, plate_t - text_t])
            label(text_t + 1);
    }
} else {
    // 볼록: 판 위에 글자를 더하기 (0.01mm 겹쳐서 확실히 붙여요)
    plate_with_hole();
    translate([0, 0, plate_t - 0.01])
        label(text_t + 0.01);
}
