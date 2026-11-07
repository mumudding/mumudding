# 디자인 토큰과 스타일 기준

## 범위와 현재 상태

[루트 목차](../../AGENTS.md)와 [패키지 기준](../AGENTS.md)를 먼저 읽는다. token 관리 및 앱/UI의 스타일 작업에 적용하며 React 동작 규칙은 [프론트 공통](../../rules/frontend.md)에 있다. 이 문서를 읽었다고 token에 React 의존성이 필요한 것은 아니다.

`@mds/token`은 CSS 진입점 `@mds/token/theme.css` 하나만 export한다(`src/theme.css`). 이 파일이 토큰 값의 단일 원본이며, 핸드오프 H2 "사용 토큰" 목록만 담는다. TS 상수/타입 export는 없다. 값이 CSS와 TS 두 곳에 생기지 않게 하기 위해서이며, UI가 토큰 이름을 타입으로 필요로 할 때 생성 방식과 함께 다시 결정한다.

- Primitive(gray/navy/sky/success/danger)는 `@theme` 밖 `:root` CSS 변수로만 둔다. 유틸리티 클래스는 Semantic 토큰만 만든다(`bg-navy-800` 같은 클래스는 없다).
- 색은 유틸리티 전용 네임스페이스(`--background-color-*`, `--text-color-*`, `--border-color-*`, `--outline-color-*`)에 둔다. 그래서 bg 토큰은 `bg-*`로만, text 토큰은 `text-*`로만 쓸 수 있다.
- Tailwind 기본 색·spacing·radius·shadow·font-size·font-weight·leading·tracking·ease 스케일은 비웠다. spacing은 숫자가 곧 px이다(`p-4` = 4px, `p-16` = 16px). 토큰에 없는 `p-0`, `inset-0` 등은 만들어지지 않는다.
- 연결된 앱은 client다(`@import "tailwindcss";` 다음 줄 `@import "@mds/token/theme.css";`). admin은 아직 Tailwind 기본 테마를 쓴다.

## 토큰 정의와 사용

- 화면 코드는 Semantic 토큰 클래스만 쓴다. 토큰은 핸드오프 목록의 범위이며, 목록에 없는 토큰 이름을 쓰거나 디자인 시스템이 완성됐다고 설명하지 않는다. 핸드오프에서 값이 확정되지 않은 `color.status.success.text/.border`, `color.status.info.text`(sky.700, success.500/700)는 아직 없다.
- 값을 추가하기 전에 같은 의미·상태·재사용 범위가 있는지 확인한다. 모든 일회성 레이아웃 값을 전역 토큰으로 만들지는 않는다. 여러 곳의 임의 색상/간격/타이포 값이 같은 디자인 결정을 표현하면 하나의 원본을 정한다.
- Primitive는 원시 팔레트/수치, Semantic은 목적·상태를 나타내는 구분으로 검토한다. 디자인 근거 없이 전체 계층을 먼저 생성하지 않는다. 색상·단위·타이포 구조와 TS 객체/CSS 변수 중 소비 방식을 결정하고 연결 지점을 명시한다.
- TS 토큰이 Tailwind 클래스나 CSS 변수가 되는 것은 자동이 아니다. 매핑을 도입하면 단일 원본과 생성/노출 방식을 정하고 앱별로 같은 값을 복사하지 않는다. CSS 변수나 theme 정의 추가가 필요한 경우 실제 설정 변경 작업으로 별도 다룬다.
- 토큰 이름/값/구조 변경은 양쪽 앱과 UI에서 검색하고 테마·상태·대비에 미치는 영향을 확인한다. 패키지 import/의존 방향은 모노레포 규칙을 따른다.

토큰을 연결한 앱(client)에서는 Semantic 클래스만 생성된다. 연결하지 않은 앱(admin)의 기본 팔레트는 문서 변경만으로 금지하지 않고, 연결 작업에서 기존 클래스를 함께 옮긴다.

알려진 문제: UI의 `cn`(tailwind-merge)은 토큰 이름을 모른다. `cn("text-title-l", "text-primary")`처럼 타이포그래피와 글자색을 함께 넘기면 앞의 클래스가 지워지고, `pb-safe-bottom`·`duration-*`·`ease-*`·`z-*` 토큰끼리는 충돌이 정리되지 않는다. 해결(`extendTailwindMerge` 설정) 전까지 이 조합은 `cn` 밖에서 쓰거나 결과를 확인한다.

## Tailwind와 스타일 책임

- 앱 글로벌 CSS는 기본 문서/폰트/앱 theme 경계를, 페이지는 화면 배치를, 공통 UI는 컴포넌트의 일관된 상태 스타일을 소유한다. 특정 페이지 편의를 위해 공통 컴포넌트의 우선순위를 무작정 높이지 않는다.
- variant는 완성된 클래스 문자열의 작은 정적 매핑으로 표현할 수 있다. `bg-${color}-500`처럼 런타임 조합으로 빌드 시 클래스 탐지를 깨뜨리지 않는다. 불필요하게 CVA 같은 새 도구를 전제하지 않는다.
- 기존 cn의 clsx/tailwind-merge를 사용하되 그것이 모든 CSS specificity를 해결한다고 가정하지 않는다. !important·중복 selector로 덮기 전에 생성 클래스·레이어·상속·적용 순서를 확인한다.
- UI 패키지에 Tailwind 클래스를 도입하면 client/admin의 소스 탐지 범위에서 해당 클래스가 실제 생성되는지 확인한다. 현재는 명시적 @source가 없고 Button도 클래스가 없어 정상 빌드만으로 공유 UI 스타일 탐지를 검증할 수 없다. 필요하면 각 CSS 기준 경로의 @source를 검토한다.
- hover/focus/disabled/loading/selected 스타일을 의미에 맞게 확인하고, 접근성 대비·키보드 포커스·모션 감소 설정을 존중한다. 접근성 상호작용 기준은 [UI 문서](../mds-ui/AGENTS.md)를 따른다.
- font-family(`--font-sans`)는 토큰이 정의하지만 Pretendard 폰트 파일 로딩은 앱의 책임이며 아직 어느 앱에도 없다. 실제 사용 폰트와 fallback, 로딩 시 레이아웃 변화를 확인하고 선언만으로 폰트 적용 완료라고 보고하지 않는다.

## 검증

token에는 현재 lint script만 있고 tsconfig/typecheck/build/test script는 없다. 토큰 결과는 client build와 생성된 CSS로 확인한다. 도입 시 preset 선택은 [공통 설정](../../rules/configuration.md), 검증 범위는 [검증 절차](../../rules/verification.md)를 따른다. 없는 명령을 적지 말고 변경된 export·소비 경로·스타일 결과를 확인하며 검증 공백을 보고한다. 앱의 타입/build 통과는 미사용 token 파일 검증을 보장하지 않는다. UI/token 스타일 변경은 적용된 화면에서 정상/상태별/반응형/포커스/대비를 확인한다. 테스트/토큰 파이프라인 도입은 별도 제안한다.

기술 근거: https://tailwindcss.com/docs/detecting-classes-in-source-files
