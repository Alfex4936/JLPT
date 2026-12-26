# 요미텐 · 매일 10분 일본어

한국인 학습자용 JLPT N5~N1 일일 어휘 학습과 자유 연습 웹앱. **완전 오프라인, `file://` 로 index.html 직접 열어 동작해야 한다** (fetch/XHR/모듈 import 금지 — 데이터는 `<script src>` 로 로드).

## 학습자 프로필 (설계 제약)
- 한국어 모어. 히라가나/가타카나는 읽을 수 있음. **한자는 전혀 모름.**
- 따라서 한자만 보여주면 정보 0. 항상 かな 읽기 + 한글 발음 표기를 같이 노출.
- 강점: 한국 한자음. `問題 = 문제`, `無理 = 무리` 처럼 한자음이 한국어 단어와 겹치는 경우가 매우 많음 → `hj` 필드가 최강의 암기 후크다. 눈에 잘 띄게 배치.

## 데이터 계약
`window.JLPT` 배열에 각 레벨 파일이 push 한다. **없는 파일은 조용히 무시**(404 나도 앱 동작).

덱은 index.html 에 없다. 시작 화면은 개수표만 읽고, 덱은 그 모드에 들어갈 때 `app.js` 가 script 태그를 꽂아 부른다 — fetch 가 아니라 클래식 script 태그라 `file://` 에서도 동작한다.

```html
<!-- index.html: 시작 화면이 쓰는 것만 -->
<script>window.JLPT = window.JLPT || [];</script>
<script src="data/manifest.js"></script>
<script src="data/kana.js"></script>
```

```js
// app.js: 단어 모드에 들어갈 때
need('words', function () { /* window.JLPT 가 채워진 뒤 */ });
```

`data/manifest.js` 는 개수표 하나다. 덱이 온 뒤에는 실제 배열이 이기므로 개수표가 낡아도 화면 안에서 숫자가 어긋나지는 않는다.

```js
window.JLPT_N = { words: {"5":679, ...}, kanji: {"5":423, ...}, reading: 51 };
```

각 데이터 파일: `window.JLPT.push(...[ {...}, {...} ])`

단어 객체:

| 키 | 뜻 | 예 | 없을 수 있음 |
|---|---|---|---|
| `i` | 고유 id (정수) | `12` | 아니오 |
| `lv` | 급수 5~1 | `5` | 아니오 |
| `w` | 표기 (한자 또는 かな) | `"毎朝"` | 아니오 |
| `k` | かな 읽기 | `"まいあさ"` | 아니오 |
| `h` | 한글 발음 표기 | `"마이아사"` | 아니오 |
| `hj` | 한국 한자음 | `"매조"` | **예** (かな 단어는 null) |
| `hjp` | 한자별 한자음 | `"毎매 朝조"` | **예** |
| `ko` | 한국어 뜻 배열, 최대 3 | `["매일 아침"]` | 아니오 |
| `p` | 품사(한국어) | `"명사"` | 아니오 |
| `e` | 예문 (일본어, 한자 포함) | `"毎朝コーヒーを飲みます。"` | 예 |
| `ek` | 예문의 かな 전용 읽기 | `"まいあさコーヒーをのみます。"` | 예 |
| `eh` | 예문 한글 발음, 어절 단위 공백 | `"마이아사 코히오 노미마스"` | 예 |
| `eo` | 예문 한국어 번역 | `"매일 아침 커피를 마십니다."` | 예 |
| `en` | 영어 뜻 (참고용, 기본 숨김) | `"every morning"` | 예 |
| `same` | 한자음이 한국어 뜻과 일치(`1`) — 한국인에게 사실상 공짜 어휘 | `1` | 예 (없으면 불일치) |

품사 값 집합: 명사 / 동사(타) / 동사(자) / い형용사 / な형용사 / 부사 / 조사 / 접속사 / 감탄사 / 접두사 / 접미사 / 대명사 / 수사 / 연체사 / 표현

## 카드 레이아웃 (정보 우선순위)
```
                                    N5 · 명사            ← 급수 배지 + 품사
        まいあさ                                          ← かな (읽을 수 있는 유일한 단서, 크게)
         毎朝                                             ← 표기, 가장 큼
      마이아사 · 한자음 매조                                 ← 한글 발음 + 한자음(하이라이트)
   ─────────────────────────────
        매일 아침                                          ← 뜻 (최대 3개, 번호)
   ─────────────────────────────
   毎朝コーヒーを飲みます。                                  ← 예문
   まいあさコーヒーをのみます。                               ← 예문 かな (한자 못 읽으므로 필수)
   매일 아침 커피를 마십니다.                                ← 예문 번역
```

## 기능 요구
- **자동 슬라이드**: 기본 15초, 설정에서 3~60초. 남은 시간 진행 바(부드럽게).
- **셔플**: 기본 ON. 시드 셔플로 세션 재현 가능. 순서대로 모드도 제공.
- **레벨 필터**: N5~N1 다중 선택. 선택 즉시 덱 재구성.
- **가리기 모드(요청 사항 아님, 권장)**: 뜻을 처음엔 가리고 N초 뒤/클릭 시 공개 → 회상 훈련. 토글 가능, 기본 OFF.
- **컨트롤**: 재생/일시정지, 이전/다음, 처음부터, 즐겨찾기(★).
- **키보드**: `Space` 재생/정지, `←/→` 이전/다음, `↑` 뜻 공개, `S` 즐겨찾기, `V` 발음, `?` 도움말.
- **발음(TTS)**: `speechSynthesis` 로 `ja-JP` 음성. 단어 클릭 또는 `V`. 자동 읽기 옵션.
- **즐겨찾기 덱**: ★ 한 단어만 모아 반복.
- **진행 상태 저장**: localStorage (설정, ★, 마지막 위치, 본 횟수).
- **모바일**: 좌우 스와이프로 이전/다음, 세로 한 화면에 카드 전체.
- **접근성**: 대비 충분, `prefers-reduced-motion` 존중, 포커스 링 유지.

## 폰트 (이미 다운로드 완료, `assets/fonts/`)
로컬 woff2 를 `@font-face` 로 로드하고, **반드시 시스템 폰트 폴백을 함께 지정**한다 (브라우저가 `file://` 에서 폰트를 막아도 앱이 멀쩡해야 함).

| 파일 | 용도 | family 이름 |
|---|---|---|
| `klee-one-japanese-400-normal.woff2`, `...-600-...` | **표기(한자) 대형 표시** — 교과서체 계열, 획이 또렷해 한자 학습에 최적 | `Klee One` |
| `noto-sans-jp-japanese-400-normal.woff2`, `...-700-...` | かな 읽기, 예문, 일본어 UI | `Noto Sans JP` |
| `noto-sans-jp-latin-400-normal.woff2` | 라틴/숫자 | `Noto Sans JP` |
| `noto-sans-kr-korean-400-normal.woff2`, `...-700-...` | 한국어 뜻·UI | `Noto Sans KR` |

폴백 스택 예: `"Klee One","Hiragino Mincho ProN","Noto Sans JP","Hiragino Kaku Gothic ProN","Apple SD Gothic Neo",system-ui,sans-serif`.
`font-display: swap`. 폰트 로딩 실패 감지 시(document.fonts.check) 조용히 시스템 폰트로 진행 — 경고 배너 띄우지 말 것.

## TTS (요구사항, 중요)
`speechSynthesis` 사용. **기본은 단어(`k` 또는 `w`)만 읽는다.**
- 켜기/끄기 토글 (기본 ON).
- **음량 슬라이더** 0~100% (`utterance.volume`), 속도 슬라이더 0.5~1.5 (`rate`).
- 음성 선택: `lang` 이 `ja` 로 시작하는 voice 목록 드롭다운 (macOS 는 보통 Kyoko/Otoya). ja 음성이 없으면 TTS 섹션에 "일본어 음성 없음" 표시하고 기기 음성 선택만 비활성.
- 옵션: `예문도 읽기`(기본 OFF), `단어 두 번 읽기`(기본 OFF).
- 카드가 바뀌면 이전 발화 `cancel()` 후 새로 발화 (겹침 금지).
- 수동 재생: 단어 클릭 또는 `V`.
- `speechSynthesis.getVoices()` 는 비동기이므로 `voiceschanged` 이벤트 처리 필수.

## 앰비언트 모드 (모니터에 띄워두고 방치)
사용 패턴: 보조 모니터에서 전체화면으로 몇 시간 자동 재생.
- 전체화면 버튼(`F`) — Fullscreen API.
- 3초 무입력 시 컨트롤/설정 UI 페이드 아웃, 마우스 움직이면 복귀. 카드는 항상 보임.
- 전체화면에서는 타이포 스케일 업 (`clamp()` + vh 기반), 카드가 화면 중앙에 크게.
- 덱 끝에 도달하면 재셔플 후 무한 반복 (멈추지 않음).
- 화면 절전 방지: `navigator.wakeLock` 있으면 사용, 없으면 무시.
- 장시간 구동 안전: `setInterval` 누적 방지, 카드 전환 시 DOM 재사용, 메모리 누수 없게.

## かな 데이터 계약

`data/kana.js` 는 배열이 아니라 객체 하나를 통째로 대입한다 (`window.JLPT_KANA = {...}`). 없어도 앱은 뜬다.

```js
window.JLPT_KANA = {
  i: {                                  // かな 문자열이 곧 id 다 (히라·가타·요음·확장이 서로 겹치지 않는다)
    "き": {r:"ki", h:"기", g:"hb", s:"h"},
    "し": {r:"shi", h:"시", g:"hb", s:"h", a:["si"]}
  },
  g: [                                  // 표. c[열][행] = かな 또는 null(五十音図 빈칸)
    {k:"hb", s:"h", n:"히라가나 기본", c:[["あ","い","う","え","お"], ...]}
  ]
};
```

| 키 | 뜻 | 없을 수 있음 |
|---|---|---|
| `r` | 대표 romaji (헵번식). 표에 적히는 값 | 아니오 |
| `h` | 한글 표기 (`tools/kana2hangul.js`, 어두형) | 아니오 |
| `g` | 그룹 키 — `hb` `hy` `kb` `ky` `ke` | 아니오 |
| `s` | 스크립트 — `h`(히라) / `k`(가타) | 아니오 |
| `a` | 추가로 인정할 입력 (`si`, `tu`, `sya` …) | 예 |

**선택 단위는 열이다.** 앱은 `g[].c` 의 열 인덱스로 `"hb:3"` 같은 id 를 만들어 `jlpt.kana.v1` 에 저장한다. 열 순서를 바꾸면 사용자의 기존 선택이 다른 열을 가리킨다 — 표를 고칠 때는 열을 **뒤에 추가**하고 기존 인덱스를 유지할 것.

## かな 타자 연습 (요구사항)

- 글자 하나를 크게 띄우고 로마자 입력을 받는다. **정답과 일치하는 순간 즉시 다음 글자** — Enter 불필요.
- 입력이 어느 정답의 접두사도 아니게 되는 순간을 오답으로 판정한다(`k` 는 대기, `z`(정답 `ki`)는 즉시 오답).
- 오답: 카드 흔들림 + 입력 비우기. `S.kanaTries`(기본 3, 1~6)번 틀리면 정답을 공개하고, 공개된 정답을 그대로 쳐야 넘어간다.
- 정답 확인 뒤(또는 정답 공개 시) 그 글자를 TTS 로 읽는다. **그 전에는 읽지 않는다** — 정답을 알려주는 셈이 된다.
- 틀린 글자는 같은 바퀴 안에서 다시 나온다. 카운터는 `한 번에 맞힌 글자 / 선택 글자 수`.
- 글자별 `[정답, 오답]` 을 `jlpt.kanastat.v1` 에 쌓는다.
- 한 바퀴가 끝나면 오답 없이 맞힌 글자 수를 전체 글자 수와 함께 표시한다. 오답이 있으면 해당 글자만 다시 연습할 수 있다. 만점이면 새 바퀴를 시작할 수 있다.
- 자동 전환 타이머·진행 바·이전/다음 버튼은 이 모드에서 쓰지 않는다.
- 모바일: 입력칸 font-size ≥ 16px(iOS 확대 방지), 도크는 한 줄.

## 글꼴 선택 (요구사항)

일본어 글꼴 12종 중 하나를 고른다. 선택값은 CSS 변수 `--f-sel` 에 **쉼표까지 포함한 조각**으로 들어가고, `--f-word`·`--f-jp`·`--f-kana` 스택 맨 앞에 끼워진다.

- 번들 6종(Kosugi Maru · Shippori Mincho · Zen Kurenaido · Yusei Magic · Hachi Maru Pop · Dela Gothic One)은 **かな 만 담은 서브셋**이다. 한자는 스택 뒤쪽으로 글리프 단위 폴백된다.
- 시스템 글꼴 항목은 `document.fonts.check()` 로 설치 여부를 보고 **없으면 목록에서 뺀다**.
- `무작위` 는 かな 카드마다 글꼴을 바꾼다. 단어·한자 카드에는 적용하지 않는다(기본값과 같게 둔다).
- 기본값은 `''`(지금까지의 스택 그대로).

## 읽기 데이터 계약

`data/reading.js` 는 `window.JLPT_READING = {...}` 하나를 대입한다. 없어도 앱은 뜬다.

```js
window.JLPT_READING = {
  src: { name:"ウィキニュース", site:"ja.wikinews.org", license:"CC BY 4.0", licenseUrl:"..." },
  a: [{
    i:"r12345",                       // 기사 id (uid 는 "r-" + i)
    t:[["名古屋市立大学","なごやしりつだいがく"], ["病院","びょういん"], ["で",null]],  // 제목 루비
    tk:"なごやしりつだいがく…",        // 제목 전체 かな (TTS 용)
    to:"나고야시립대학병원에서…",       // 제목 번역
    u:"https://ja.wikinews.org/wiki/...", d:"2023年4月16日",
    s:[{ r:[[표기, 읽기|null], ...], k:"문장 전체 かな", o:"한국어" }],
    n:5, hard:0.6
  }]
};
```

루비 조각 `r` 은 이어 붙이면 원문이, 읽기 쪽을 골라 이어 붙이면 `k` 가 나와야 한다. 빌드가 이걸 검사하고 어긋나면 그 문장을 버린다.

## 읽기 (요구사항)

- 한자 위에 `<ruby><rt>` 로 후리가나. 끄더라도 **줄 높이는 그대로** 둔다(`visibility`) — 글줄이 튀면 읽던 자리를 잃는다.
- 문장을 누르면 그 문장만 읽는다. 넘기는 값은 표기가 아니라 `k`(かな) 다.
- 눈 버튼은 그 문장의 번역만 연다. 기본은 닫힘, `K` 로 전체 토글.
- 후리가나 크기(0.52~0.88em)와 글꼴을 사용자가 고른다. 濁点·半濁点이 작으면 ば 와 ぱ 가 구별되지 않는다.
  루비는 100% かな 이므로 한자가 없는 かな 전용 서브셋 글꼴을 그대로 쓸 수 있다 — 기본은 Kosugi Maru.
  크기 칩 값과 `DEFAULTS.rt` 는 반드시 일치해야 한다. 어긋나면 기본값이 어느 칩에도 안 걸려 되돌아갈 수 없다.
- **기본은 한 문장씩 크게**(`readOne`). 기사 전체를 한 화면에 넣으면 본문이 작아지고 루비는 그 0.62배라 濁点·半濁点이 사라진다. 현재 문장과 다음 문장을 함께 둔다. 넓은 화면은 두 단, 좁은 화면은 한 단이다. 다음 문장을 눌러서 이동할 수 있다.
- 이 모드에서는 `fit()` 의 세로 축소를 건너뛰고 스테이지를 스크롤한다. 글자를 줄이면 모드의 목적이 사라진다.
- 기사 카드는 다른 카드보다 넓다(최대 1120px). 줄 길이는 `ch` 가 아니라 `em` 으로 잡는다 — `ch` 는 라틴 기준이라 일본어에서 줄이 훨씬 짧아진다.
- 자동 전환·진행 바·재생 버튼은 쓰지 않는다. 문장 이동(이전/다음)만 남기고, 끝에서 기사를 넘긴다.
- 출처와 라이선스를 카드 안에 표시하고 원문으로 링크한다 (CC BY 4.0 의 요구사항).

## 시작 화면

홈의 주 동작은 오늘 학습 시작이다. 지난 7일 회상 기록과 현재 급수의 진도를 보여 준다. 자유 연습에서 단어·한자·かな·읽기를 고른다.

## 오늘의 학습

- 새 단어도 뜻을 가리고 시작한다. 한국어 뜻을 맞히면 정답 표시와 함께 다음 문제로 진행한다. 오답과 ‘모르겠어요’에는 뜻과 예문을 보여 주고 사용자가 확인한 뒤 넘어간다.
- 활동 시간 10분 동안 기한이 된 오답, 첫 복습, 새 단어, 장기 복습을 번갈아 묻는다. 복습 기한이 오래된 단어가 같은 그룹 안에서 먼저 나온다. 남은 순서를 조금씩 채우므로 빠르게 풀면 더 많이 진행할 수 있다.
- 첫 오답은 다른 두 문제 뒤에, 재시도에서도 틀리면 다른 네 문제 뒤에 한 번 더 묻는다. 남은 문제가 적으면 간격을 줄이고, 시간이 끝나거나 사이에 낄 문제가 없으면 다음 일일 복습으로 넘긴다. 재시도는 그날의 첫 채점이나 장기 진도를 올리지 않는다. 업데이트 전에 시작한 당일 학습은 저장된 순서대로 마친다.
- 맞히면 기존 상자 일정에 따라 1·3·7·21·60일 간격으로 복습한다. 일 단위 일정은 해당 지역 날짜부터 유효하다. 틀리면 가장 짧은 간격으로 돌아간다. 일일 학습은 자정을 넘기면 전날의 오답도 복습 대상으로 삼는다. 같은 날 정해진 분량을 마치면 오늘 기록을 다시 볼 수 있다.
- 현재 급수의 모든 단어가 두 번째 상자에 한 번씩 도달하면 다음 급수로 간다. 기존 복습 기록도 사용한다. 진도 숫자는 앱에서 저장한 첫 응답 기록이다.
- 같은 날에는 카드, 정답 공개 상태와 남은 시간을 이어 간다. 탭을 숨기거나 45초 넘게 조작이 없으면 시간 누적이 멈춘다. 날짜가 바뀌면 새 분량을 고른다. 저장 키는 `jlpt.daily.v1`이며 단어별 일정은 `jlpt.srs.v1`을 공유한다.

## 글자별 암기 단서

오늘의 학습과 자유 연습에서 낱말의 각 한자를 한 번씩 표시한다. 훈음, 관련 낱말의 읽기와 뜻을 함께 쓰고, 부수는 Unicode 17.0의 사전 분류를 따른다. 일부 글자의 시각 연상은 편집한 기억 장면이다. 뜻을 답하기 전에는 단서를 가린다. 글자 버튼은 같은 자리에 두고, 누른 글자의 설명 하나를 버튼 줄 아래에 펼친다. 같은 글자를 다시 누르면 접힌다. [한자 학습과 이미지 연상 연구](https://www.jstage.jst.go.jp/article/jjep1953/48/4/48_389/_article/-char/en) · [Unicode Unihan](https://www.unicode.org/reports/tr38/#kRSUnicode)

## 비기능
- 파일 구성: `index.html`, `assets/app.js`, `assets/style.css`, `assets/fonts/*`, `data/*.js`.
- 빌드 도구 없음. 외부 네트워크 요청 0 (폰트도 로컬). 완전 오프라인.
- 시작 화면은 덱을 읽지 않는다. 부트에 로드하는 건 개수표(0.3KB)와 かな(16KB)뿐이고, 단어·한자·읽기 덱 4.5MB 는 그 모드를 고를 때 온다.
- 렌더는 현재 카드만. rAF 루프는 자동 슬라이드가 재생 중일 때만 돈다.
- 글꼴 미리보기 타일은 설정 패널을 처음 열 때 만든다 — 미리보기 글자 하나가 그 글꼴 파일을 통째로 받아 오기 때문이다.
- `start.command`(더블클릭용): `python3 -m http.server` 로 로컬 서버 띄우고 브라우저 열기 — `file://` 제약을 확실히 피하는 경로도 제공.

## 화면별 디자인 참고

사용자가 매일 실제로 할 행동을 기준으로 Dribbble 시안에서 채택할 부분을 골랐다. 홈을 떠나면 판화 표지는 접히고, 학습할 글자와 그다음 행동이 중심에 온다.

| 화면 | 적용한 결정 | 참고한 Dribbble 시안 |
|---|---|---|
| 홈과 최근 7일 기록 | 오늘 할 일 하나를 크게 표시한다. 복습량과 새 단어 수를 시작 전에 보여 주고, 최근 학습일과 급수 진도는 별도로 읽는다. | [LingoLoop][loop] · [Path, Speaking Practice & Progress][path] · [Nixtio][nixtio] |
| 새 단어 익히기 | 일본어 표기와 독음 옆에 발음 버튼을 둔다. 넓은 화면에서 뜻과 예문을 옆에 놓는다. 뜻과 예문은 같은 면에 묶고 한 단어씩 읽는다. | [Japanese Learning App][assembly] · [Languages Learning][sherman] · [Learn Language][hatch] |
| 뜻 떠올리기와 재시도 | 질문은 한 번에 하나다. 뜻과 예문 번역을 함께 가리고, 한국어 뜻을 제출하면 채점과 함께 정답을 공개한다. | [Path, Speaking Practice & Progress][path] · [Japanese Learning App][assembly] · [Learn Language][hatch] |
| 오늘의 학습 결과 | 첫 정답 수와 다시 본 단어 수를 분리한다. 오답마다 읽기와 한국어 뜻을 같은 줄에 둔다. | [Nixtio][nixtio] · [Path, Speaking Practice & Progress][path] · [LingoLoop][loop] |
| 자유 연습 · 단어 | 넓은 화면은 표기와 뜻을 두 단으로, 예문은 아래 전폭으로 읽는다. 음성 호버는 예문 옆 스피커에만 표시한다. | [Japanese Learning App][assembly] · [Languages Learning][sherman] · [Learn Language][hatch] |
| 자유 연습 · 한자 | 훈음과 한국 한자음을 중심에 두고, 아래에는 해당 한자가 들어간 낱말을 모아 눌러 듣게 한다. | [Japanese Learning App][assembly] · [Languages Learning][sherman] · [Elytra Reader Type Settings][type] |
| かな 타자 | 작은 글자까지 한 덩어리로 가운데 두고 바로 아래에서 답한다. 입력 직후 같은 위치에서 피드백을 받는다. | [Learn Language][hatch] · [Path, Speaking Practice & Progress][path] · [Japanese Learning App][assembly] |
| かな 글자 선택 | 히라가나와 가타카나를 전환하고 열 단위로 선택한다. 두 문자 종류를 합친 선택량을 시작 버튼 옆에서 본다. | [Learn Language][hatch] · [Elytra Reader Type Settings][type] · [Book Reader View & Settings][book] |
| かな 한 바퀴 결과 | 서로 다른 글자 수를 분모로 표시한다. 오답 글자와 독음·횟수를 같은 줄에서 보고 바로 재도전한다. | [Nixtio][nixtio] · [Learn Language][hatch] · [Path, Speaking Practice & Progress][path] |
| 기사 읽기 | 본문 폭과 루비 줄간격을 확보하고, 한 문장 모드에서는 글자 크기와 다음 문장 표지로 읽는 위치를 구별한다. | [Mobile Reading App][mobile] · [Elytra Reader Type Settings][type] · [Book Reader View & Settings][book] |
| 설정 | 학습, 재생·발음, 화면·글꼴, 기록의 네 분류를 고른다. 분류 안에서 값과 미리보기를 조정한다. | [Elytra Reader Type Settings][type] · [Book Reader View & Settings][book] · [Mobile Reading App][mobile] |
| 도움말 | 들어온 화면에 해당하는 조작을 먼저 펼친다. 상단 닫기와 키보드 포커스 복귀를 제공한다. | [Keyboard shortcuts!!][keys] · [Command Palette & Global Search][commands] · [Elytra Reader Type Settings][type] |
| 빈 덱과 예정된 복습이 없는 날 | 비어 있는 이유와 돌아갈 곳을 같은 면에 둔다. 필터 문제는 바로 설정을 열어 해결한다. | [LingoLoop][loop] · [Learn Language][hatch] · [Path, Speaking Practice & Progress][path] |

[loop]: https://dribbble.com/shots/27710152-Language-Learning-App-UI-Concept
[path]: https://dribbble.com/shots/27953087-Language-Learning-App-UI-Path-Speaking-Practice-Progress
[nixtio]: https://dribbble.com/shots/27103651-Language-Learning-App-UI-Design
[assembly]: https://dribbble.com/shots/233815-Japanese-Learning-App-2-4
[sherman]: https://dribbble.com/shots/26184990-Languages-Learning-App-UI-UX
[hatch]: https://dribbble.com/shots/26943092-Learn-Language-UI-App
[type]: https://dribbble.com/shots/10758489-Elytra-Reader-Type-Settings
[book]: https://dribbble.com/shots/4359935-Book-Reader-App-Redesign-Reader-View-Settings
[mobile]: https://dribbble.com/shots/27526137-Mobile-Reading-App
[keys]: https://dribbble.com/shots/15635006-Keyboard-shortcuts
[commands]: https://dribbble.com/shots/27774429-Command-Palette-Global-Search-Modal-UI

## 2026년 12월 화면 검토

[Dribbble 학습 화면 최근순 목록](https://dribbble.com/search/shots/recent?q=learning+streak&timeframe=now)에서 Edtech, Smart Learning, LingoLoop를 다시 살펴봤다. 검색 색인일과 작품 게시일은 구분한다. 아래 시안은 이번 검토에 추가한 참고 자료이며 위 표에는 각 화면의 참고 작품을 세 개 이상 적었다.

| 참고 화면 | 이번에 적용한 선택 |
|---|---|
| [Edtech Mobile Learning](https://dribbble.com/shots/27941714-Edtech-Mobile-Learning-App-Design) | 학습을 끝내는 지점에서 다음 행동 하나를 강조한다. 결과의 그림은 홈과 같은 판화를 쓴다. |
| [Smart Learning](https://dribbble.com/shots/27883438-E-Learning-Mobile-App-UI-Design-Smart-Learning-App) | 성취 수치와 다음 연습을 두 영역으로 묶고 좁은 화면에서 위아래로 배치한다. |
| [Lexquilo](https://dribbble.com/shots/27770213-Language-Learning-Practice-App) | 학습, 응답, 피드백에 필요한 정보량을 다르게 둔다. |
| [LingoFlow](https://dribbble.com/shots/27872160-LingoFlow-Gamified-Language-Learning-App) | 학습 결과에서 누적 기록을 접고 이번 바퀴와 오답 재도전을 우선한다. |
| [Animated Onboarding Flow](https://dribbble.com/shots/27424578-Animated-Onboarding-Flow-AI-Language-Learning-App) · [Interactive Audio Buttons](https://dribbble.com/shots/3971100-Interactive-audio-and-video-buttons) | 카드를 넘기는 방향을 움직임에 연결한다. 예문 위에서는 글과 번역을 고정하고 음성 아이콘이 짧게 반응한다. |

학습 설계에서 참고한 근거와 적용 범위는 다음과 같다.

- 어휘를 먼저 회상한 뒤 답을 확인하도록 했다. 첫 응답을 따로 저장하고, 그날 틀린 항목만 다시 풀 수 있다. [외국어 어휘 인출 실험](https://pubmed.ncbi.nlm.nih.gov/18276894/) · [오류와 교정 피드백 연구 검토](https://doi.org/10.1146/annurev-psych-010416-044022)
- 관련 정보를 가깝게 두는 원칙을 참고해 오답 글자·로마자·한글 읽기를 한 줄에 묶었다. 공간 근접성 메타분석은 주로 도해와 설명을 다루므로 이 앱에서 같은 효과 크기를 기대한다고 단정할 수 없다. [공간 근접성과 분할 주의 메타분석](https://eric.ed.gov/?id=EJ1186641)
- 방향 전환 235ms는 읽던 자리를 놓치지 않도록 선택한 디자인 값이다. 문장이나 뜻이 먼저 바뀌고 입력은 즉시 가능하다. 시스템에서 모션 감소를 설정하면 이동·흔들림·막대 출현 효과를 끈다. [W3C 상호작용 애니메이션](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)

### 가라오케 속독과 학습 화면 개편

`pace`는 홈에서 여는 독립 화면이다. `assets/pace.js`에 연습용 창작 글과 문장 구별 보기를 넣었다. 1박에 두 모라를 진행하며 홀수 모라 다음에는 반 박자를 쉰다. 도움말을 열거나 탭을 숨기면 일시정지한다. `jlpt.pace.v1`에 글 번호, BPM, 표기 종류, 박자음, 12줄 연속 여부를 저장한다. `jlpt.pace.progress.v1`은 끝까지 표시한 줄의 모라와 영어 표기를 저장한다. 단일 문자 모드에서 변환된 표기만 기록하며 원래 글자와 두 번 세지 않는다. 재생 기록의 전체 범위는 가나 덱 244개와 보충 문자 30개, 영어 표기 48개다.

홈의 오늘의 속독은 기기 현지 날짜 단위다. 300초 동안 혼합 표기로 줄을 이어 읽고 180초 동안 발음을 고른 뒤 120초 동안 발음의 위치를 고른다. 자유 연습의 글 선택, 표기와 연속 옵션은 보존한다. `jlpt.pace.routine.v1`에 날짜, 진행 시간, 현재 글과 줄, 단계별 정답과 시도 수 및 복습 대상을 저장한다. 당일 중단 시 현재 줄부터 재생하며 채점하지 않은 문제는 새로 출제한다. 완료일은 `jlpt.pace.days.v1`에 최근 7회까지 저장하고 단어 학습일과 겹치면 한 번만 센다.

오늘의 속독은 `jlpt.pace.routine.v1`의 `speeds.h`와 `speeds.k`에 히라가나와 가타카나의 시작 속도, 현재 속도, 자동 상승 상한, 최근 응답, 힌트와 출제 수를 독립적으로 저장한다. 이전 버전의 공통 속도를 양쪽 초기값으로 쓰고, 당일 응답과 힌트는 해당 문자에 배정한다. 자유 연습의 속도 설정은 별도다.

줄마다 모라 수를 히라가나 H, 가타카나 K로 센다. 요음은 한 칸이고 ー는 바로 앞 칸과 같은 문자로 본다. 두 속도가 h, k BPM이면 줄 전체의 속도는 (H + K) / (H/h + K/k) BPM이다. 화면에서만 반올림하며 줄 경계를 넘긴 잔여 시간은 다음 박자에 반영한다. 속도 확인과 위치 복습은 각 문제에 해당하는 한 종류의 문자만 보여 주고 그 속도로 채점한다. 속도 확인에서는 지난 복습을 우선하고 출제 횟수가 더 적은 문자도 고루 묻는다.

아래 조절 기준은 각 문자에 독립적으로 적용된다. 다음 날에는 마지막 속도를 이어받고 응답과 힌트는 새로 모은다. 단위는 10 BPM, 범위는 60~210 BPM이다. 수동 변경 시 변경한 속도를 자동 상승 상한의 새 기준으로 삼는다.

- 속도 확인 단계에서 최근 10개 응답 중 정답 9개 이상, 2초 이내 정답 7개 이상, 정답 가나 4종 이상이면 10 BPM 올린다. 자동 상승 상한은 기준 속도보다 20 BPM 높다.
- 속도 확인 또는 복습 단계에서 최근 6개 이내에 오답이 3개 쌓이면 10 BPM 내린다. 시간 초과와 모르겠어요도 오답이다. 줄 읽기에서는 진행 시간 30초 안에 서로 다른 가나 3개의 힌트를 보면 10 BPM 내린다.
- 속도를 조절하면 표본을 비운다. 마지막 위치 복습은 새 표본으로 시작하며 감속만 한다. 현재 문제는 출제 속도로 채점하고 다음 문제 표시 시간부터 조절한다. 응답 제한 시간은 3초로 고정한다.

힌트와 오답은 글자별 `missed`에 날짜를 남긴다. 당일 연속 정답으로 헷갈림을 해제해도 날짜는 유지한다. 다음 학습일에 오래된 항목부터 다시 물으며, 다른 날 맞혀야 날짜가 지워진다. 오늘의 마지막 단계에서는 오늘 헷갈린 글자를 먼저 물은 뒤 아직 약한 글자 위주로 출제하고, 모두 통과하면 오늘 풀었던 글자를 섞는다. 제한 시간을 넘기면 한 문제만 처리하고 멈춘다.

### 낱말 조합

`assets/pace-words.js`는 긴 외래어와 작은 ゃゅょ, っ, ー의 일곱 가지 조합을 각각 10개씩 제공한다. 장음 유형은 ー 표기 기준이다. 유형별 100 BPM으로 시작해 모라당 30/BPM초 표시하고 다른 문자로 표기한 발음을 보기 네 개에서 고른다. 4초 안에 맞히면 정답이다. 오답, 모름, 시간 초과, 3초를 넘긴 정답을 복습에 넣는다. 표시 중 중단하면 채점하지 않는다.

- `jlpt.pace.words.v1`에 유형별 시도·정답·속도와 낱말별 우선순위·연속 성공·복습일을 저장한다. 다른 낱말 네 개를 연속해서 3초 이내에 맞히면 해당 유형만 10 BPM 올리고 두 번 연속 막히면 10 BPM 내린다. 범위는 60~210 BPM이다.
- 이전 날짜에 막힌 낱말을 먼저 확인한다. 오답은 우선순위를 2, 느린 정답은 1 높인다. 상한은 8이다. 방금 막힌 유형을 우선하면서 직전 낱말의 연속 출제를 피한다. 자동 추천은 세 문제마다 다른 유형도 탐색한다. 같은 낱말을 두 번 연속 빠르게 맞히면 집중 대상에서 빼고 다음 학습일에 다시 확인한다.
- 오늘의 속독에서는 가나 두 문제마다 낱말을 넣는다. 2분 복습에 약한 낱말이 남으면 한 문제씩 교대한다. 이전 날짜의 낱말 복습은 단계 시작에 먼저 내며 끝까지 13초 미만이면 새 낱말을 내지 않는다. `wordTotal`, `wordRight`, `lastWord`로 단계별 낱말 수와 마지막 출제 시점의 가나 수를 저장한다. 가나 채점과 속도는 독립적이다.
- `node tools/check-pace-words.js`로 분류, 보기, 속도와 날짜 전환을 확인한다.

### 가나 한 글자

가나 244개의 속도 확인은 별도 키 `jlpt.pace.check.v1`에 글자별 연속 정답으로 통과한 최고 속도, 직전 정답 속도와 헷갈림 여부를 저장한다. 세 칸 표시 시간은 90/BPM초, 응답 시간은 3초다. 가린 뒤 묻는 한 칸만 채점한다. 같은 글자의 직전 정답과 이번 정답 중 느린 속도로 통과한다. 오답, 건너뛰기, 시간 초과, 개별 발음 힌트는 그 글자의 통과와 연속 기록을 초기화한다. 일반 확인은 최근 두 문제를 피하면서 헷갈린 글자와 한 번 맞힌 글자를 우선한다. 헷갈림 모드에서는 위치를 무작위로 바꿔 해당 소리의 위치를 묻는다. 10문제마다 멈추며 답이 없어도 한 문제에서 대기한다. 탭 숨김, 도움말, 화면 전환은 진행 중인 문제를 채점하지 않는다.

| 화면 | 적용한 구성 | Dribbble 참고 |
|---|---|---|
| 홈 | 두 연습을 나란히 두고 최근 7일과 급수 진도를 한 줄로 묶는다. | [Language Learning Dashboard](https://dribbble.com/shots/26167733-Language-Learning-Dashboard) · [LinguaLab](https://dribbble.com/shots/27952362-LinguaLab-Language-Learning-Dashboard-UI-Design) · [Learnio](https://dribbble.com/shots/27699413-Language-Learning-Dashboard-Learnio) |
| 가라오케 속독 | 현재 줄과 다음 줄을 동시에 보여주고 읽는 위치를 밑줄로 구분한다. | [Music Streaming & Karaoke](https://dribbble.com/shots/27508979-Music-Streaming-Karaoke-Mobile-App-UI-Design) · [Verse](https://dribbble.com/shots/24478745-Verse-Music-Lyrics-App) · [Synced Lyrics](https://dribbble.com/shots/27958388-AI-Karaoke-App-Synced-Lyrics-Pitch-Feedback-UI) |
| 일일 학습·단어·한자·가나 | 문제와 응답, 예시를 분리하고 모바일 재생 조작부를 압축한다. | [Kanji Study](https://dribbble.com/shots/22487908-Kanji-Study-Flashcards) · [Vocabulary Flashcard](https://dribbble.com/shots/18244126-Vocabulary-flashcard-app) · [Lesson Path](https://dribbble.com/shots/27999680-Language-Learning-App-UI-Lesson-Path-Flashcards-Streak) |
| 읽기 | 현재 문장과 다음 문장의 명도와 크기에 차이를 둔다. | [Reading Mobile](https://dribbble.com/shots/26041969-Reading-Mobile-App-UI-Design) · [Mobile Reading](https://dribbble.com/shots/27526137-Mobile-Reading-App) · [CozyChapter](https://dribbble.com/shots/27186947-CozyChapter-Book-Reader-Mobile-App) |
| 설정·도움말 | 선택한 분류를 구별하고 각 영역의 제목에 같은 색을 사용한다. | [Smart Set](https://dribbble.com/shots/26309167-Smart-Set-Clean-Settings-UI-with-Dark-Theme) · [Settings UI](https://dribbble.com/shots/24911263-Settings-UI-Design) · [Light & Dark](https://dribbble.com/shots/27001062--Settings-UI-Light-Dark-Mode-Exploration) |
