# 학생용 React 앱

## 범위와 필수 문서

`apps/client/**`에 적용한다. [루트 목차](../../AGENTS.md) → [프론트 공통](../../rules/frontend.md) 순서로 읽는다. API는 [API 기준](../../rules/frontend-api.md), 컴포넌트는 [UI 기준](../../packages/mds-ui/AGENTS.md), 스타일은 [토큰·스타일 기준](../../packages/mds-token/AGENTS.md)의 해당 기준도 읽는다. 의존성/설정 변경은 [패키지 기준](../../packages/AGENTS.md)가 담당한다.

## 현재 구현과 적용 기준

- React 19.3.1, React Router DOM 7, TanStack Query 5, Tailwind 4, Vite 8을 사용한다. Vite에 React Compiler Babel preset이 연결돼 있다.
- `src/main.tsx`는 폰트·글로벌 CSS를 불러오고 StrictMode → QueryClientProvider → BrowserRouter → App을 조립한다. Devtools는 본문 밖에서 개발 환경에만 표시한다. `src/apps/App.tsx`는 `.app-layout` 안에 본문용 main을 둔다. 현재 화면 콘텐츠와 라우트는 없으며, BrowserRouter 존재를 라우트 구현 완료로 해석하지 않는다.
- `src/shared/apis/query-client.ts`에 안정적인 QueryClient 인스턴스가 있다. 실제 요청/query key/mutation/폼/공통 훅/에러 경계는 아직 없다. 새 기능이 생기면 관련 코드 가까이 배치하고 모든 레이어를 먼저 만들지 않는다.
- 서버 상태 정책은 현재 위치인 `src/shared/apis/`에서 관리한다. `src/apis/`로 바꾸기 위해 이동하지 않는다. 세부 배치와 조건부 Query 선택은 API 문서를 따른다.
- `src/lib/utils.ts`는 UI 패키지의 cn을 재-export한다. 같은 클래스 결합 함수를 새로 구현하지 않는다.
- 글로벌 CSS는 `tailwindcss` 다음에 `@mds/token/theme.css`와 `@mds/token/base.css`를 import한다. Tailwind 기본 색·spacing 등은 비어 있으며 Semantic 토큰 클래스만 생성된다. font-sans는 Pretendard Variable 우선이며 `src/main.tsx`에서 `pretendard` 가변 폰트 dynamic subset을 불러온다. 없는 토큰/폰트가 연결됐다고 가정하지 않는다.
- 글로벌 CSS는 `@source "../../node_modules/@mds/ui/src"`로 공유 UI 클래스도 탐지한다. `.app-layout`은 좌우 safe-area를 처리한다. 내부 일반 콘텐츠는 이를 중복 적용하지 않고, 화면에 고정되는 헤더·하단 바는 자체 safe-area 처리를 확인한다.

## 검증

정적 검사 명령과 app/node 설정의 검사 범위는 [검증 절차](../../rules/verification.md)를 따른다. UI/API 동작 검증은 [프론트 공통](../../rules/frontend.md#동작-검증)의 완료 기준을 따른다.
