# 공통 컴포넌트 설계

## 범위와 읽기 순서

이 패키지 작업은 [루트 목차](../../AGENTS.md) → [패키지 기준](../AGENTS.md) → [프론트 공통](../../rules/frontend.md)를 읽는다. 아래 컴포넌트 판단 기준은 앱 문서에서 참조하므로 앱 내부 컴포넌트에도 적용되지만, 해당 코드를 패키지로 옮기라는 뜻은 아니다. 스타일은 [토큰·스타일 기준](../mds-token/AGENTS.md)를 읽는다.

## 현재 구현

- `@mds/ui`는 Button과 cn을 공개한다. Button 구현은 default export, barrel에서 named export한다. UI에서 쓴 Tailwind 클래스는 두 앱의 글로벌 CSS가 `@source "../../node_modules/@mds/ui/src"`로 스캔해 생성한다(Tailwind 공식 문서의 외부 라이브러리 등록 방식). `src` 폴더 위치를 바꾸면 두 앱의 이 경로도 고친다. Compound/Context/공통 훅/별도 CSS는 없다.
- Button은 ButtonHTMLAttributes와 children, 선택적 primary/secondary variant를 받는다. variant는 `_variant`로 버려지고 네이티브 button만 렌더한다. variant 스타일/로딩 처리가 이미 있는 것으로 가정하지 않는다.
- UI는 token 패키지에 의존하지 않는다. 클래스 조합에는 clsx + tailwind-merge 기반 cn이 있고, 토큰 클래스 이름(타이포·safe-bottom·duration·ease·z)을 등록해 두었다. 토큰 이름을 바꾸거나 추가하면 이 목록도 함께 고친다.

## 컴포넌트와 Props

- [공통 작업 절차](../../rules/workflow.md)의 책임 기반 분리 기준을 따른다. 단순 wrapper를 늘려 흐름을 숨기거나 하나의 컴포넌트에 독립 기능을 모두 합치지 않는다.
- 새 UI 전 기존 컴포넌트와 Props/variant를 확인한다. 공통 UI는 대학/식단/권한 같은 도메인을 모르고 값과 사건 callback으로 작동하게 한다. 앱 전용 화면은 사용처 가까이에 둔다.
- 필요한 값만 Props로 받는다. 부모 state setter나 거대한 도메인 객체를 넘겨 부모 내부 구현에 결합시키기보다 onSelect/onSubmit 같은 의미 있는 사건 계약을 사용한다. callback 하나에 무관한 동작을 묶지 않는다.
- 네이티브 래퍼는 적절한 HTML 속성, className, 접근성 속성과 이벤트를 보존한다. 충돌할 때 우선순위를 의도적으로 정하고 필요한 ref 전달도 React 19 계약에 맞춰 검토한다. 단언으로 Props 충돌을 숨기지 않는다.
- 배타적인 모드는 union variant로 표현하고 독립 상태인 disabled 등은 boolean으로 유지한다. variant가 과도하게 늘면 책임 분리를 검토한다. 중첩 삼항 대신 의미 있는 조건·조기 반환을 사용하되 단순 삼항까지 금지하지 않는다.
- 제어/비제어 값의 소유자를 정하고 섞지 않는다. form의 초기값·검증 오류·제출 상태를 분리하되 서버 검증을 대체한다고 생각하지 않는다. 사용하지 않는 Props를 받아 무시하는 방식으로 API만 선제 확장하지 않는다.

## Compound는 필요한 경우만

현재 Compound 패턴은 없다. Props/children 합성보다 유리한 실제 슬롯/공유 상태가 있을 때만 도입한다. 부모·자식 조합 계약, Provider 밖 사용과 잘못된 자식 구성의 실패 방식, Context 구독 범위를 정한다. 트리 재귀 렌더링은 별도 책임이며 Compound 때문에 반드시 필요한 것이 아니다. children 복제나 숨은 Context를 무조건 도입하지 않는다.

## 접근성과 상태

- 동작은 button, 이동은 link를 쓴다. 네이티브 키보드 동작을 유지하고 클릭 div에 이벤트를 덧붙이는 방식은 피한다.
- Button의 type을 사용 맥락에 맞춰 명시한다. 현재 기본 HTML submit 동작을 바꾸는 수정은 폼 소비자 영향이 있는 계약 변경이다. 패키지 기본값을 문서 작업에서 바꾸지 않는다.
- 입력 label 연결, 아이콘 버튼의 이름, 이미지 목적에 따른 alt, 오류 설명 연결, 키보드 순서와 명확한 focus-visible을 확인한다. 상태를 색상만으로 전달하지 않는다.
- disabled/loading/selected 등의 의미와 시각 상태를 일치시킨다. aria-disabled만으로 클릭이 차단되지는 않는다. 제출 중 중복 실행과 성공/실패 피드백을 확인한다.
- dialog/menu 등 상호작용을 추가하면 Escape·포커스 진입/복귀·키보드 이동 계약을 먼저 확인한다. 검증된 도구가 필요하면 기존 의존성 승인 절차로 제안한다.

새 컴포넌트의 export 정책과 Button 기본 type의 일괄 변경은 미정이다. 미정인 동안에는 주변 코드의 기존 방식을 따르고, 새 방식이 필요하면 확인을 요청한다. 사용 맥락에 맞춘 type 명시와 현재 계약 보존 기준은 그대로 적용한다.

## 검증

정적 검사 명령·자체 script 공백·공개 API 변경의 앱 검증 범위는 [검증 절차](../../rules/verification.md)를 따른다. variant·상태·키보드·폼 동작은 실제 UI에서 검증하고 타입 검사와 구분한다. 현재 Button의 variant 미구현은 향후 개선 대상이며 규칙 충족 상태로 보고하지 않는다.
