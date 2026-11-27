# 디자인 토큰과 스타일 기준

## 범위와 현재 상태

[루트 목차](../../AGENTS.md)와 [패키지 기준](../AGENTS.md)를 먼저 읽는다. token 관리 및 앱/UI의 스타일 작업에 적용하며 React 동작 규칙은 [프론트 공통](../../rules/frontend.md)에 있다. 이 문서를 읽었다고 token에 React 의존성이 필요한 것은 아니다.

`@mds/token`은 CSS만 제공한다. 토큰 진입점 `@mds/token/theme.css`와 문서 기본 규칙 `@mds/token/base.css`를 따로 export한다. 토큰 범위는 핸드오프 H2 "사용 토큰", 값은 디자인 시스템 v0.2 "04 CSS 변수" 기준이며 CSS가 원본이다.

| 파일                 | 담는 것                                                                                                  |
| -------------------- | -------------------------------------------------------------------------------------------------------- |
| `src/theme.css`      | 진입점. 아래 파일을 불러오는 순서만 관리한다                                                             |
| `src/color.css`      | Primitive 팔레트(`:root`), Semantic 색 `@theme`                                                          |
| `src/typography.css` | `--typo-{token}-size/-lh/-weight/-ls` 값, `text-*`·`font-sans` 연결                                      |
| `src/scale.css`      | spacing, radius, elevation, motion, z-index, breakpoint                                                  |
| `src/base.css`       | 문서 기본 규칙(body 줄바꿈, 입력란 16px). theme.css에 포함되지 않으며 별도 export(`@mds/token/base.css`) |

- 각 파일은 자기 영역의 Tailwind 기본값을 먼저 비우고(`--*: initial`) 바로 아래에 정의한다. 기본값 제거를 진입점 한 곳에 모으면 먼저 불러온 파일의 토큰까지 지워진다.
- 타이포그래피 클래스는 Tailwind `text-{token}`이다(`md:` 등 변형 가능). 숫자는 기본 `tabular-nums`, 말줄임은 `truncate`·`line-clamp-2`를 쓴다.
- 태블릿(`md`, 768px 이상)에서는 display(28/38 → 32/42)와 title.L(24/32 → 26/36)만 값이 바뀐다. `prefers-reduced-motion: reduce`에서는 duration.normal·slow가 0ms가 된다.
- `safe-bottom`은 `max(16px, env(safe-area-inset-bottom))`이며, 두 앱 index.html의 `viewport-fit=cover`가 있어야 env() 값이 잡힌다.
- 브레이크포인트는 `md`(768px)만 있다. 기본 sm/lg/xl/2xl은 비웠고 데스크톱(1025px 이상)은 디자인 시스템에 예약만 되어 있다.
- Primitive(gray/navy/sky/success/danger)는 `@theme` 밖 `:root` CSS 변수로만 둔다. 유틸리티 클래스는 Semantic 토큰만 만든다(`bg-navy-800` 같은 클래스는 없다).
- 색은 유틸리티 전용 네임스페이스(`--background-color-*`, `--text-color-*`, `--border-color-*`, `--outline-color-*`, `--accent-color-*`)에 둔다. 그래서 bg 토큰은 `bg-*`로만, text 토큰은 `text-*`로만 쓸 수 있다.
- 디자인 시스템 부품의 상태 색(action._의 hover·pressed·disabled, ghost, status._.emphasis·border, text.disabled)과 모션(duration.fast, easing.exit)도 H2 범위에 포함된다. 값은 v0.2 그대로이며, 부품이 쓰지 않는 상태 토큰은 두지 않는다.
- Tailwind 기본 색·spacing·radius·shadow·font-size·font-weight·leading·tracking·ease 스케일은 비웠다. spacing은 숫자가 곧 px이다(`p-4` = 4px, `p-16` = 16px). Tailwind 문서·예제의 `p-4`(16px)와 의미가 다르므로 옮겨 올 때 숫자를 px 기준으로 바꾼다. 쓸 수 있는 숫자는 0·2·4·8·12·16·20·24·32·40과 `safe-bottom`이며, 0은 여백 초기화·위치 지정(`p-0`, `inset-0`)용이다. 핸드오프 컴포넌트 치수는 이름 있는 spacing 토큰(`control-sm/md/lg` 36/44/48, `row`·`row-lg` 52/56, `label` 56, `sticky-offset` 64, `icon-sm`·`icon-xl` 14/64, `card-w` 240, `card-h` 176)으로 두고 높이·폭·scroll-margin에만 쓴다.
- client와 admin 모두 `@import "tailwindcss";` → `@import "@mds/token/theme.css";` → `@import "@mds/token/base.css";` 순서로 가져오고, 공통 UI 클래스는 `@source "../../node_modules/@mds/ui/src";`로 스캔한다. base.css는 theme.css의 변수를 쓰며, 입력란 크기는 변수가 없으면 16px으로 대체한다. 이 대체값은 최소 크기를 강제하지 않는다.

## 토큰 정의와 사용

- 화면 코드는 Semantic 토큰 클래스만 쓴다. 토큰은 핸드오프 목록의 범위이며, 목록에 없는 토큰 이름을 쓰거나 디자인 시스템이 완성됐다고 설명하지 않는다.
- 값을 추가하기 전에 같은 의미·상태·재사용 범위가 있는지 확인한다. 모든 일회성 레이아웃 값을 전역 토큰으로 만들지는 않는다. 여러 곳의 임의 색상/간격/타이포 값이 같은 디자인 결정을 표현하면 하나의 원본을 정한다.
- Primitive는 원시 팔레트/수치, Semantic은 목적·상태를 나타내는 구분으로 검토한다. 디자인 근거 없이 전체 계층을 먼저 생성하지 않는다. 색상·단위·타이포 구조와 TS 객체/CSS 변수 중 소비 방식을 결정하고 연결 지점을 명시한다.
- TS 토큰이 Tailwind 클래스나 CSS 변수가 되는 것은 자동이 아니다. 매핑을 도입하면 단일 원본과 생성/노출 방식을 정하고 앱별로 같은 값을 복사하지 않는다. CSS 변수나 theme 정의 추가가 필요한 경우 실제 설정 변경 작업으로 별도 다룬다.
- 토큰 이름/값/구조 변경은 양쪽 앱과 UI에서 검색하고 테마·상태·대비에 미치는 영향을 확인한다. 패키지 import/의존 방향은 모노레포 규칙을 따른다.

두 앱 모두 Semantic 클래스만 생성된다.

UI의 `cn`(tailwind-merge)에는 토큰 클래스 이름(타이포 12개, `safe-bottom`·컴포넌트 치수, `duration-*`, `ease-*`, `z-*`)이 등록돼 있다(`packages/mds-ui/src/lib/utils.ts`). 이 토큰 이름을 바꾸거나 추가하면 그 목록도 함께 고친다.

## Tailwind와 스타일 책임

- 앱 글로벌 CSS는 기본 문서/폰트/앱 theme 경계를, 페이지는 화면 배치를, 공통 UI는 컴포넌트의 일관된 상태 스타일을 소유한다. 특정 페이지 편의를 위해 공통 컴포넌트의 우선순위를 무작정 높이지 않는다.
- variant는 완성된 클래스 문자열의 작은 정적 매핑으로 표현할 수 있다. `bg-${color}-500`처럼 런타임 조합으로 빌드 시 클래스 탐지를 깨뜨리지 않는다. 불필요하게 CVA 같은 새 도구를 전제하지 않는다.
- 기존 cn의 clsx/tailwind-merge를 사용하되 그것이 모든 CSS specificity를 해결한다고 가정하지 않는다. !important·중복 selector로 덮기 전에 생성 클래스·레이어·상속·적용 순서를 확인한다.
- UI 소스는 두 앱의 글로벌 CSS에서 `@source "../../node_modules/@mds/ui/src";`로 등록한다(앱이 선언한 `@mds/ui` 의존성의 링크를 경유). UI 클래스 추가 시 앱 소스에 없는 UI 전용 클래스가 양쪽 앱의 생성 CSS에 포함되는지 확인한다. 정상 빌드만으로 클래스 생성을 보장하지 않는다.
- `viewport-fit=cover`에 따른 좌우 safe-area는 각 앱의 `.app-layout`이 처리한다. 내부 일반 콘텐츠에서 여백을 중복 적용하지 않으며, 화면 가장자리에 고정되는 요소는 별도로 처리한다. `safe-bottom`은 하단용이므로 좌우 여백을 대신하지 않는다.
- hover/focus/disabled/loading/selected 스타일을 의미에 맞게 확인하고, 접근성 대비·키보드 포커스·모션 감소 설정을 존중한다. 접근성 상호작용 기준은 [UI 문서](../mds-ui/AGENTS.md)를 따른다.
- font-family(`--font-sans`)는 토큰이 정의하고, 폰트 파일 로딩은 앱의 책임이다. client/admin의 `src/main.tsx`가 `pretendard` 가변 폰트 dynamic subset CSS를 import한다. 실제 사용 폰트와 fallback, 로딩 시 레이아웃 변화를 확인하고 선언만으로 폰트 적용 완료라고 보고하지 않는다.

## 검증

token의 script는 lint이며, CSS 결과는 client/admin build와 생성된 CSS로 확인한다. 도입 시 preset 선택은 [공통 설정](../../rules/configuration.md), 검증 범위는 [검증 절차](../../rules/verification.md)를 따른다. 없는 명령을 적지 말고 변경된 export·소비 경로·스타일 결과를 확인하며 검증 공백을 보고한다. 앱의 타입/build 통과는 미사용 token 파일 검증을 보장하지 않는다. UI/token 스타일 변경은 적용된 화면에서 정상/상태별/반응형/포커스/대비를 확인한다. 테스트/토큰 파이프라인 도입은 별도 제안한다.

기술 근거: https://tailwindcss.com/docs/detecting-classes-in-source-files
