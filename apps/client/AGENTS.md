# 학생용 React 앱

## 범위와 필수 문서

`apps/client/**`에 적용한다. [루트 목차](../../AGENTS.md) → [프론트 공통](../../rules/frontend.md) 순서로 읽는다. API는 [API 기준](../../rules/frontend-api.md), 컴포넌트는 [UI 기준](../../packages/mds-ui/AGENTS.md), 스타일은 [토큰·스타일 기준](../../packages/mds-token/AGENTS.md)의 해당 기준도 읽는다. 의존성/설정 변경은 [패키지 기준](../../packages/AGENTS.md)가 담당한다.

## 현재 구현과 적용 기준

- React 19.3.1, React Router DOM 7, TanStack Query 5, Tailwind 4, Vite 8을 사용한다. Vite에 React Compiler Babel preset이 연결돼 있다.
- `src/main.tsx`는 폰트·글로벌 CSS를 불러오고 StrictMode → QueryClientProvider → App을 조립한다. Devtools는 본문 밖에서 개발 환경에만 표시한다. `src/apps/App.tsx`는 `.app-layout` 안에서 `routers/router.tsx`의 `RouterProvider`를 렌더한다. 라우트는 `/home`(홈), `/feedback`(건의하기), `*`다.
- `src/shared/apis/`에 `apiFetch`·`ApiError`(`instance.ts`), `ENDPOINT`·query key(`constants/`), 응답 런타임 검증(`parse.ts`), 식당 정보(`restaurants/`)·주간 메뉴(`menus/`) queryOptions, 건의 mutationOptions(`feedbacks/`), 두 조회를 화면 모델로 합치는 매퍼(`toRestaurants.ts`)가 있다. 개발 서버는 `/api`를 `http://localhost:3000`으로 프록시한다(`vite.config.ts`). 현재 시각은 `shared/utils/clock.ts`로 서울 기준 값을 만들고, 개발 환경에서는 `/home?now=<ISO 시각>`으로 주입할 수 있다.
- 서버 상태 정책은 현재 위치인 `src/shared/apis/`에서 관리한다. `src/apis/`로 바꾸기 위해 이동하지 않는다. 세부 배치와 조건부 Query 선택은 API 문서를 따른다.
- 클래스 결합은 `@mds/ui`의 cn을 쓴다. 같은 클래스 결합 함수를 새로 구현하지 않는다.
- 화면 코드는 계층으로 나눈다. 의존 방향은 `pages → shared(components·utils·types) → @mds/ui → @mds/token`이며, `eslint.config.js`의 `no-restricted-imports`가 역방향 import와 페이지 간 import를 막는다.

  | 위치                                 | 담는 것                                                                                                                                                                                                                                                      |
  | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
  | `src/shared/types`                   | 화면용 도메인 모델(Corner, MenuOfDay, OperatingStatus 등). API 응답 형태가 아니며 변환은 데이터 계층에서 한다                                                                                                                                                |
  | `src/shared/utils`                   | 운영 상태·정렬·기본 끼니·시간/날짜 포맷·원본 식단 파싱·상태→뱃지 표시값(`getStatusBadge`) 같은 순수 함수. 현재 시각은 인자로 받고 React·컴포넌트를 import하지 않는다                                                                                         |
  | `src/shared/components`              | 2개 이상 페이지에서 쓰는 화면 조각(preview-card, menu-card, info-card, week-nav 등). 이름은 역할 기준이며 도메인 단어(restaurant, meal, corner 등)를 쓰지 않는다. 데이터 패칭·전역 상태·라우팅·현재 시각 읽기를 하지 않고, 계산된 값과 콜백을 props로 받는다 |
  | `src/pages/{page}` (+ `/components`) | 그 페이지 전용 조합. 다른 페이지를 import하지 않는다                                                                                                                                                                                                         |

- 디자인 시스템 부품을 감싸는 래퍼 컴포넌트를 만들지 않는다. 사용처에서 `@mds/ui`를 직접 쓰고, 도메인 값 → 부품 props 매핑이 반복되면 `shared/utils`의 순수 함수로 둔다(예: `getStatusBadge(status)` → `{ tone, label, dot }`).
- 글로벌 CSS는 `tailwindcss` 다음에 `@mds/token/theme.css`와 `@mds/token/base.css`를 import한다. Tailwind 기본 색·spacing 등은 비어 있으며 Semantic 토큰 클래스만 생성된다. font-sans는 Pretendard Variable 우선이며 `src/main.tsx`에서 `pretendard` 가변 폰트 dynamic subset을 불러온다. 없는 토큰/폰트가 연결됐다고 가정하지 않는다.
- 글로벌 CSS는 `@source "../../node_modules/@mds/ui/src"`로 공유 UI 클래스도 탐지한다. `.app-layout`은 좌우 safe-area를 처리한다. 내부 일반 콘텐츠는 이를 중복 적용하지 않고, 화면에 고정되는 헤더·하단 바는 자체 safe-area 처리를 확인한다.

## 검증

정적 검사 명령과 app/node 설정의 검사 범위는 [검증 절차](../../rules/verification.md)를 따른다. UI/API 동작 검증은 [프론트 공통](../../rules/frontend.md#동작-검증)의 완료 기준을 따른다.
