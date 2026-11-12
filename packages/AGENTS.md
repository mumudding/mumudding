# Workspace 패키지와 의존성 설계

## 범위와 현재 계약

[루트 목차](../AGENTS.md)와 [공통 작업 절차](../rules/workflow.md)를 먼저 읽는다. 이 문서는 `packages/**`의 패키지 설계와 모든 Workspace의 공개 경계에 적용한다. React 구현/스타일/상태/API 요청 설계는 범위 밖이고 서버 구현은 서버 하네스를 함께 따른다.

- pnpm workspace는 `apps/*`, `packages/*`, 루트 packageManager는 pnpm 11.5.2다. 앱/설정 scope는 `@mumudding`, 디자인 시스템은 실제로 `@mds/ui`, `@mds/token`이다. 폴더명으로 scope를 추측하거나 일괄 변경하지 않는다.
- UI는 `exports["."] = "./src/index.ts"`, token은 `exports["./theme.css"]`, `exports["./base.css"]`(CSS만)로 소스를 제공한다. 자체 build/dist와 별도 main/types 필드는 없다. 앱이 소스를 번들링하는 현재 계약을 유지한다.
- ESLint는 `/base`, `/node`, `/react`의 JS, TypeScript는 `/base.json`, `/node.json`, `/react.json`의 JSON을 직접 공개한다. 모든 패키지는 현재 private다. 외부 publish는 별도 작업이다.
- 현재 그래프·소비 여부·검증 공백은 변경 시 manifest/import를 다시 확인한다. 의존성 선언은 [의존성 관리](../rules/dependencies.md), preset은 [공통 설정](../rules/configuration.md), Turbo와 검증은 [검증 절차](../rules/verification.md)를 해당 변경 때 읽는다.

## 새 앱과 패키지의 배치

- 자체 실행·배포 수명주기가 있는 진입점은 `apps/`, 다른 Workspace가 공개 API로 import하는 라이브러리와 설정은 `packages/`에 둔다. 배포 단위와 소비 단위를 구분해야 새 수집기나 공용 모듈의 위치를 폴더 관례로 추측하지 않는다.
- 폴더 위치는 프론트 전용 경계를 강제하지 않는다. UI/token의 소비자와 package.json 의존 관계, 요구하는 런타임으로 경계를 판단한다. 서버에 프론트 패키지 의존성을 추가하는 것은 단순 경로 정리가 아니다.
- 새 패키지를 만들기 전 아래 공통화 기준을 적용한다. 앱 내부 기능이라면 사용처 가까이 두고, 독립 패키지의 실제 가치가 생겼을 때 분리한다.

## 의존 방향과 공개 API

- 앱은 필요한 공통 패키지를 소비한다. 패키지에서 특정 앱 내부를 import하거나 서로 다른 앱 내부를 직접 import하지 않는다. 앱 배포 주기가 공통 코드의 변경을 강제하지 않게 하기 위해서다.
- 다른 Workspace는 package.json의 exports로 노출한 경로만 사용한다. `../../packages/.../src`, `@mds/ui/src/...` 및 다른 Workspace를 가리키는 paths alias로 경계를 우회하지 않는다. 앱의 `@/`는 해당 앱 내부용이다.
- 필요한 기능이 export에 없으면 기존 공개 API로 해결 가능한지 먼저 본다. 노출이 필요하면 최소 진입점을 추가하고 소비자 타입/런타임 호환성을 확인한다. 내부 파일을 모두 export하거나 특정 앱 전용 옵션을 공용 API에 누적하지 않는다.
- 코드 import뿐 아니라 manifest의 dependencies/devDependencies/peerDependencies, config extends를 포함해 순환을 검사한다. type-only 순환도 허용된 예외로 보지 않는다. Turbo 순서나 alias로 순환을 감추지 않는다.
- 타입 전용 사용은 `import type`으로 런타임 경계를 명시한다. 타입이 export된 선언 파일에 남는다면 소비자도 그 패키지를 해석해야 하므로 무조건 devDependency로 내리지 않는다.

## 공통화 판단

새 패키지/추상화 전에는 역할과 의미, 함께 바뀌는 이유, 독립 소비 가능성, 앱 간 결합 증가, 검증·배포 경계의 가치를 설명한다. 사용처가 둘이라는 이유만으로 합치지 않는다. 이름만 같고 변경 이유가 다르면 중복 유지가 더 명확할 수 있다.

기존 패키지의 책임에 들어가는지 먼저 확인하되 관련 없는 코드를 몰아넣지 않는다. 실제 요구·소비자가 없는 shared/utils 패키지, 단순 위임 레이어, 예상되는 미래 용도의 옵션은 만들지 않는다.

## 디자인 시스템 경계

- token은 Tailwind v4 테마 CSS(`@mds/token/theme.css`)와 문서 기본 규칙 CSS(`@mds/token/base.css`)만 제공하며 React·DOM·앱 설정을 사용하지 않는다. 이런 독립성을 유지하고 UI나 앱을 역참조하지 않는다.
- UI는 Storybook에 토큰 스타일을 적용하기 위해서만 `@mds/token`을 devDependency로 둔다. 부품 코드의 런타임 import는 없고, 클래스 이름으로만 토큰을 쓴다. 런타임에 token을 import하게 되면 dependencies로 옮기고 공개 import 경로를 정한다.
- UI에는 앱의 대학/식단 비즈니스 로직, 인증 상태, 서버 환경/DB 코드를 넣지 않는다. 공개 컴포넌트/유틸 타입 변경은 client/admin 영향으로 검토한다. 구체적인 React 구현 규칙은 [UI 하네스](mds-ui/AGENTS.md)의 책임이다.
- TS 소스 export는 Vite 소비에는 맞지만 Node 배포 호환성까지 증명하지 않는다. 서버에서 공통 런타임 코드를 소비하게 되면 Node가 실행할 JS와 타입 진입점, ESM 확장자, 빌드 순서를 먼저 검증한다. 무조건 모든 패키지에 dist 빌드를 추가하지 않는다.
