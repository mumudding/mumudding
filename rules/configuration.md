# 공통 설정을 선택하고 상속하는 기준

## 범위

TypeScript·ESLint 설정 변경 때 [공통 작업 절차](workflow.md)와 [의존성 관리](dependencies.md)를 함께 따른다. 문서 참조 교정과 실제 설정 관계 변경을 구분한다.

## 공통 설정의 상속

- client/admin 앱 소스와 UI는 TS react → base, server 및 두 Vite config는 TS node → base다. ESLint는 client/admin/UI가 react → base, server가 node → base를 쓴다. token은 ESLint base를 쓴다.
- client와 UI의 `eslint.config.js`는 react preset 위에 계층 의존 방향을 지키는 `no-restricted-imports` 규칙을 더한다(client: shared/utils·shared/types, shared/components, 페이지별, UI: 앱·라우터·데이터 계층). UI는 Storybook 정적 빌드 결과(`storybook-static/`)를 lint 대상에서 뺀다.
- TypeScript extends, project references, pnpm 의존 그래프는 서로 다른 역할이다. client/admin references는 앱 안의 app/node 설정만 연결하며 UI 빌드를 예약하지 않는다. 공통 JSON preset을 쓴다고 composite project가 되는 것은 아니다.
- 같은 effective 값을 다시 선언한 경우 중복 제거를 검토하고, 다른 값이면 환경상 필요한 override인지 근거를 남긴다. 경로 옵션(include/paths/outDir 등)은 선언 파일 기준 해석을 확인한다. 문자열이 같다는 이유만으로 include를 지우지 않는다.
- 공통 preset 변경은 하위 실제 설정(`tsc --showConfig`, `eslint --print-config`)과 소비자를 확인한다. 규칙 완화나 skip/any로 오류를 숨기지 않는다. 현재 react.js의 동일 규칙 재선언은 개선 후보이지 규범이 아니다.
- 공통 ESLint 패키지에 React 플러그인이 설치되어 있어도 node/base 진입점이 이를 import하지 않도록 유지한다. 루트 진입점에서 세 구성을 한꺼번에 재-export하면 분리 목적을 해칠 수 있다.

## 실행 환경과 코드 성격에 따른 선택

| 대상                             | 현재 설정 / 선택 이유                                                                                                                                                                                                                   |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| client/admin의 브라우저 소스, UI | TS `@mumudding/typescript-config/react.json`, ESLint `@mumudding/eslint-config/react`. JSX·DOM과 Vite 번들러 해석이 필요하다                                                                                                            |
| server                           | TS `@mumudding/typescript-config/node.json`, ESLint `@mumudding/eslint-config/node`. tsc 출력 JS를 Node ESM으로 실행하므로 NodeNext와 Node 타입을 사용한다                                                                              |
| client/admin의 vite.config.ts    | 각 tsconfig.node.json이 node preset을 확장한다. 프론트 앱 안의 파일이어도 실행 환경은 Node다. 현재 ESLint의 `*.config.*` ignore로 lint 대상에서는 빠져 있다                                                                             |
| mds-token의 순수 TS 상수         | 도입 시 TS base.json에 실제 소비 방식에 맞는 lib/module/moduleResolution/types를 명시하는 안을 검토한다. ESLint는 /base의 baseConfig와 prettierConfig를 활용하고 필요한 환경만 더한다. React·DOM·Node 전역을 불필요하게 끌어오지 않는다 |

base만 확장하면 자동으로 환경 중립이 되는 것은 아니다. TypeScript 기본 lib·보이는 ambient 타입도 확인한다. token은 Vite에 소스로 제공되지만, 향후 Node 소비 여부나 출력 방식은 별도 결정이므로 새 preset을 미리 만들지 않는다.

## 참조와 override의 책임

- 소비자는 두 config 패키지를 직접 devDependencies의 `workspace:*`로 선언한다. TypeScript·ESLint 버전 정책은 의존성 문서를 따른다. JSON extends와 ESLint import는 각각 공개된 subpath를 사용한다.
- TypeScript preset은 react/node → base, ESLint는 react.js/node.js → base.js로 유지한다. 상위 규칙을 하위에 복사하면 한쪽 변경이 전파되지 않으므로 새 중복 선언을 만들지 않는다.
- 패키지별 include/paths/outDir와 환경상 필요한 override는 그 패키지가 소유한다. 동일한 효과인지 확인한 중복만 정리하고, 다른 값은 목적·소비자 영향을 설명한다. severity나 검사 수준 변경은 승인 범위를 확인한다.
- `@types/node`는 서버와 Vite 설정처럼 Node에서 실행되는 코드를 가진 Workspace에 필요하다. 폴더가 프론트인지보다 실행 파일과 tsconfig의 타입 범위를 확인한다.
- client/admin의 app/node 설정에는 `erasableSyntaxOnly`가 있어 enum 등 변환이 필요한 문법을 사용할 수 없다. 리터럴 객체와 union을 검토하되 이 제한이 없는 UI/server에 같은 설정이 있다고 가정하지 않는다.

## 검증 범위

[검증 절차](verification.md)의 설정별 소비자 표와 실제 명령을 사용한다. `tsc --showConfig`, `eslint --print-config`는 적용 값 확인이며 lint/타입 검사 성공을 대신하지 않는다. 실행 위치와 대표 소스도 함께 보고한다.
