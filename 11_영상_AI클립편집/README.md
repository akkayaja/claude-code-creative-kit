# 11. AI 클립 편집

> **얻는 능력:** 서로 크기·속도가 제각각인 AI 클립을 모아 **다듬고 → 규격을 맞추고 → 이어 붙이고 → 장면 전환과 자막**까지 넣는 능력

**왜 배우나요?** AI 영상은 한 번에 4~8초짜리 조각으로 나와요. 어떤 건 가로, 어떤 건 세로, 초당 프레임도 24·25·30으로 달라요. 그대로 붙이면 화면이 튀거나 아예 안 붙어요. 콘텐츠 키트에서 쓴 ffmpeg가 여기서 다시 나와요. 비유하면 **ffmpeg는 편집실의 재단사**예요. 옷감(클립) 크기를 맞춰 자르고 한 벌로 꿰매요.

## 📁 들어 있는 파일
- `편집_계획서.md` – 클립 목록, 자를 구간, 순서, 전환, 자막을 적는 계획표 (예시 1줄 포함)

## 🛠 준비하기
- **도구:** ffmpeg, ffprobe (`~/.local/bin`에 이미 있음). 새로 설치할 것 없어요.
- **재료 모으기:** 09·10강에서 만든 영상을 이 폴더의 `결과/원본/`에 **복사**해요 (원본은 그대로 두기).
- **💰 비용:** **무료.** 이 강의는 생성 AI를 쓰지 않아요. 클립을 새로 만들고 싶으면 그건 09·10강 규칙(크레딧 확인)을 따라요.

### 🆘 AI 클립이 하나도 없다면 — 테스트 클립 3개 만들기
아래 명령은 이 키트에서 실제로 돌려 확인했어요. 이 폴더에서 `mkdir -p 결과/원본` 후 하나씩 실행해요. 일부러 **크기·프레임이 다 다르게** 만들어서 AI 클립과 같은 문제를 겪어 보게 했어요.
```bash
~/.local/bin/ffmpeg -f lavfi -i testsrc2=size=1280x720:rate=30:duration=4 -vf "drawtext=fontfile=/System/Library/Fonts/AppleSDGothicNeo.ttc:text='장면 1':fontsize=120:fontcolor=white:x=(w-tw)/2:y=(h-th)/2:box=1:boxcolor=black@0.5:boxborderw=20" -c:v libx264 -pix_fmt yuv420p 결과/원본/테스트_1.mp4
~/.local/bin/ffmpeg -f lavfi -i color=c=0x2E86AB:size=720x1280:rate=24:duration=5 -vf "drawtext=fontfile=/System/Library/Fonts/AppleSDGothicNeo.ttc:text='장면 2':fontsize=120:fontcolor=white:x=(w-tw)/2:y=(h-th)/2" -c:v libx264 -pix_fmt yuv420p 결과/원본/테스트_2.mp4
~/.local/bin/ffmpeg -f lavfi -i color=c=0xF18F01:size=1920x1080:rate=25:duration=4 -f lavfi -i sine=frequency=440:duration=4 -vf "drawtext=fontfile=/System/Library/Fonts/AppleSDGothicNeo.ttc:text='장면 3':fontsize=160:fontcolor=white:x=(w-tw)/2:y=(h-th)/2" -c:v libx264 -pix_fmt yuv420p -c:a aac -shortest 결과/원본/테스트_3.mp4
```
→ `-f lavfi -i testsrc2...` = 컬러 테스트 화면을 가짜 카메라처럼 만들어요 / `color=...` = 단색 화면 / `drawtext` = 가운데 한글 글씨 / 1번 가로 30fps, 2번 **세로** 24fps, 3번 1080p 25fps에 **삐 소리** 포함.

## ⚠️ 알아 둘 것
- 명령은 Claude가 쓰고 **실행은 내가** 해요. 결과 파일은 꼭 열어서 눈으로 확인해요.
- 이어 붙이기 전에 **규격 통일**(같은 크기·같은 fps·같은 픽셀 형식)이 먼저예요. 이게 안 되면 붙이기가 실패하거나 화면이 깨져요.
- 크로스페이드(`xfade`)는 **겹치는 시간만큼 전체 길이가 줄어요.** 3초 클립 3개 + 0.5초 전환 2번 = 8초.
- AI 클립에 소리가 들어 있을 수도, 없을 수도 있어요. 이번엔 **영상만 편집**하고 소리는 14강에서 음악으로 채워요.
- 워터마크는 지우거나 가리지 않아요.

## 🧭 기본 미션 (순서대로)
1. 클립을 `결과/원본/`에 모은다 (AI 클립 또는 테스트 클립) → Claude에게 **ffprobe로 각 클립의 크기·fps·길이**를 표로 받아 다른 점을 확인한다
2. `편집_계획서.md`를 채운다: 순서, 각 클립에서 **쓸 구간(시작·길이)**, 전환, 자막 2~3줄
3. Claude에게 **다듬기 + 규격 통일** 명령을 받아 실행한다 → `결과/정리_1.mp4`… (모두 1280×720, 30fps)
4. 단순 **이어 붙이기**(목록 파일 + concat) → `결과/이어붙이기.mp4`
5. **크로스페이드** 버전 → `결과/크로스페이드.mp4` → 4번과 나란히 보고 차이를 느껴 본다
6. 자막 파일(`결과/자막.srt`)을 만들어 **자막 입히기** → `결과/11_완성.mp4`

<details><summary>📎 막히면 열어 보기 — 확인된 명령 예시 (테스트 클립 기준)</summary>

```bash
# 3번: 0.5초부터 3초만 자르고 1280x720·30fps로 통일 (세로 클립은 양옆을 검게 채움)
~/.local/bin/ffmpeg -ss 0.5 -i 결과/원본/테스트_2.mp4 -t 3 -vf "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30,format=yuv420p" -an -c:v libx264 결과/정리_2.mp4
# 4번: 목록.txt 안에 file '정리_1.mp4' 처럼 한 줄씩 적은 뒤
~/.local/bin/ffmpeg -f concat -safe 0 -i 결과/목록.txt -c copy 결과/이어붙이기.mp4
# 5번: 3초 클립 3개를 0.5초씩 겹치며 전환
~/.local/bin/ffmpeg -i 결과/정리_1.mp4 -i 결과/정리_2.mp4 -i 결과/정리_3.mp4 -filter_complex "[0:v][1:v]xfade=transition=fade:duration=0.5:offset=2.5[v01];[v01][2:v]xfade=transition=fade:duration=0.5:offset=5[v]" -map "[v]" -c:v libx264 -pix_fmt yuv420p 결과/크로스페이드.mp4
# 6번: 결과 폴더로 들어가서 실행 (cd 결과)
~/.local/bin/ffmpeg -i 크로스페이드.mp4 -vf "subtitles=자막.srt:force_style='FontName=Apple SD Gothic Neo,FontSize=24,Outline=2'" -c:v libx264 -pix_fmt yuv420p 11_완성.mp4
```
</details>

## 🔥 도전 미션 (기본을 끝냈다면)
- `transition=fade` 대신 `slideleft`, `circleopen`, `dissolve` 등으로 바꿔 보고 하나 고르기
- 클립 하나를 **느리게(슬로 모션)** 만들기: Claude에게 `setpts`가 뭔지 물어보기
- 편집 명령을 `결과/편집.sh` 하나로 묶어, 계획서만 고치면 다시 만들 수 있게 하기

## 💬 Claude Code에 이렇게 말해 보세요
```
결과/원본 안의 영상들을 ffprobe로 검사하는 명령을 알려 줘. 크기, fps, 길이, 소리 유무를 표로 정리해 줘.
```
```
편집_계획서.md대로 클립을 자르고 1280x720, 30fps로 통일하는 명령을 클립마다 하나씩 써 줘. 각 옵션이 무슨 뜻인지도.
```
```
정리된 클립 3개를 0.5초 크로스페이드로 이어 붙이는 명령을 써 줘. offset 숫자를 어떻게 계산했는지도 설명해 줘.
```
```
편집_계획서.md의 자막 칸으로 자막.srt를 만들어 주고, 완성 영상의 길이에 시간이 맞는지 확인해 줘.
```

## ✅ 완료 체크리스트
- [ ] 클립마다 크기·fps·길이가 다른 걸 ffprobe로 확인했다
- [ ] 모든 클립을 같은 규격으로 맞췄다
- [ ] 단순 이어 붙이기와 크로스페이드를 둘 다 만들어 비교했다
- [ ] 한글 자막이 깨지지 않고 나왔다
- [ ] `결과/11_완성.mp4`를 끝까지 봤다

## 📝 포트폴리오 한 줄 (완료 후 채우기)
- 문제: 
- 해결: 
- 효과: 
