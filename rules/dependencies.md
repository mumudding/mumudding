# 의존성을 어디에 어떻게 선언하는가

## 범위와 먼저 확인할 것

앱·패키지·루트의 package.json, catalog, lockfile 변경에 적용한다. [패키지 경계](../packages/AGENTS.md)에서 실제 소유자와 공개 API를 먼저 확인한다. [검증 절차](verification.md)로 직접·전이 소비자를 선택한다.

## 의존성 관리

새 의존성 승인 절차는 [공통 작업 절차](workflow.md)를 따른다. 승인 후 아래 기준으로 배치한다.

| 선언 | 판단 기준과 이유 |
| --- | --- |
| dependencies | 런타임에서 import하는 구현 의존성. 서버 Express/pg, UI의 clsx처럼 실제 소유 패키지가 선언한다 |
| devDependencies | 해당 Workspace의 빌드·검증·개발 도구, 공통 ESLint/TS preset. 루트 설치에 기대면 독립 설치/실행이 깨진다 |
| peerDependencies | 소비자가 제공해야 하는 호환성 계약. 공유 UI의 React/React DOM, ESLint preset의 ESLint/TS가 해당한다. 로컬 검증에 필요한 devDependency는 별도로 검토한다 |

- 승인된 설치는 소유 Workspace를 `--filter <정확한 package name>`로 지정한다. 루트는 Turbo 같은 저장소 도구에 한정한다. 설치 편의를 위해 모든 의존성을 루트에 올리지 않는다.
- 내부 패키지는 기존처럼 `workspace:*`로 선언한다. 로컬 패키지가 없을 때 레지스트리로 대체되지 않도록 하기 위함이다. 타입/도구 관계도 실제 소비자가 직접 선언한다.
- 현재 catalog는 주로 lint/TS 도구에 적용되고 앱의 직접 버전도 남아 있다. 승인된 신규 외부 의존성은 catalog 등록과 소비 패키지의 `catalog:` 선언을 함께 계획한다. 이미 catalog에 있는 라이브러리를 변경할 때도 이를 사용하고, 예외는 호환성 근거와 확인을 남긴다. 기존 직접 버전의 일괄 전환은 별도 범위로 정한다.
- catalog 버전 변경은 모든 참조자의 변경이다. Node 실행 버전, 타입 선언, peer 범위, 설치된 lockfile 버전을 함께 확인한다. catalog는 범위 공유이지 런타임 단일 인스턴스를 보장하는 장치가 아니다.
- UI는 소비 앱의 React 인스턴스를 사용한다. React/React DOM peer 범위를 앱 버전과 맞추고 향후 라이브러리 번들 도입 시 external 처리도 확인한다. 중복 설치/번들 문제를 dedupe alias로 가리기 전에 의존 관계를 수정한다.
- hoisting, 루트의 @types/react, pnpm의 autoInstallPeers 덕분에 우연히 보이는 의존성을 정식 선언의 대체로 쓰지 않는다. peer 자동 설치는 소비 앱의 계약 확인을 생략할 이유가 아니다.
- 기존 라이브러리/표준 기능/작은 로컬 구현으로 충분한지 확인한다. 미사용 의존성은 소스·설정·생성 도구까지 확인한 뒤 제거안을 제시한다. 이번 문서 작업처럼 승인 범위 밖이면 제거하지 않는다.
- 의존성 변경 작업에서는 pnpm으로 루트 lockfile을 갱신하고 diff를 확인한다. npm/yarn의 별도 lockfile 생성, lockfile 수동 편집·삭제로 오류 숨기기를 하지 않는다. `allowBuilds` 확대도 별도 실행 권한/필요성을 검토한다.

## 현재 상태와 적용 정책

루트에는 현재 Turbo 외에 `@types/react`도 있다. 이것을 루트 타입 의존성의 권장 배치로 보지 않는다. UI의 직접 타입 선언 여부와 독립 검증 영향을 먼저 확인하고 이동은 별도 작업으로 제안한다.

peer 범위는 소비자 호환성 계약이며 catalog는 버전 원본이다. UI의 현재 React/React DOM peer는 직접 범위로 남아 있다. catalog로 통일한다는 이유로 호환 범위를 무심코 좁히거나 런타임 dependencies로 이동하지 않는다.
