# 관리자 React 앱

## 범위와 필수 문서

`apps/admin/**`에 적용한다. [루트 목차](../../AGENTS.md) → [프론트 공통](../../rules/frontend.md) 순서로 읽는다. API는 [API 기준](../../rules/frontend-api.md), 컴포넌트는 [UI 기준](../../packages/mds-ui/AGENTS.md), 스타일은 [토큰·스타일 기준](../../packages/mds-token/AGENTS.md)를 작업에 맞게 읽는다. 패키지/설정 변경은 [패키지 기준](../../packages/AGENTS.md)를 따른다.

## 현재 구현과 적용 기준

- React 19.3.1 + Vite 8 + Tailwind 4다. `src/main.tsx`는 Pretendard 가변 폰트와 글로벌 CSS를 불러온 뒤 StrictMode와 App만 조립하고 `src/App.tsx`는 정적 관리자 문구를 렌더한다. 글로벌 CSS는 `@mds/token/theme.css`와 `@mds/token/base.css`를 import하므로 Tailwind 기본 색·spacing 대신 토큰 클래스만 생성된다.
- 글로벌 CSS는 `@source "../../node_modules/@mds/ui/src"`로 공유 UI 클래스도 탐지한다. 현재 UI 컴포넌트와 React Router DOM은 사용하지 않는다. `.app-layout`은 24px 본문 여백과 좌우 safe-area 중 큰 값을 적용한다. 내부 일반 콘텐츠에 safe-area를 중복 적용하지 않고, 화면에 고정되는 요소는 별도로 확인한다. 라우트/권한·폼·API·전역 상태·공통 훅·로딩/오류 경계는 아직 없다.
- client와 달리 TanStack Query 의존성/Provider 및 React Compiler 설정이 없다. client 설정을 복사해 이미 사용할 수 있다고 가정하지 않는다. 데이터 기능이 필요할 때 화면 요구와 의존성 승인을 바탕으로 도입 범위를 정한다.
- API 위치는 아직 정해지지 않았다. 첫 요청 기능에서 기능별 응집도와 client의 `shared/apis` 패턴을 참고해 결정한다. 앱 간 구현 import나 선제적인 공용 API 패키지 생성은 하지 않는다.
- 관리자 작업의 인증/권한·실패 피드백·중복 쓰기 방지는 기능 요구로 확인한다. 페이지 접근 제어 UI를 서버 인가의 대체로 취급하지 않는다. 현재 구현된 보안 기능으로 보고하지 않는다.

## 검증

정적 검사 명령과 app/node 설정의 검사 범위는 [검증 절차](../../rules/verification.md)를 따른다. UI/API 동작 검증은 [프론트 공통](../../rules/frontend.md#동작-검증)의 완료 기준을 따른다.
