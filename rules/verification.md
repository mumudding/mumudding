# 변경 영향에 따른 검증 절차

## 범위와 기준 상태

[공통 작업 절차](workflow.md)를 따른다. 명령이 정의돼 있는지, 대상 파일이 설정에 포함되는지, 실제 실행이 통과했는지는 각각 구분한다. 읽기 전용 분석 단계에서는 실행 대신 script와 설정만 대조한다.

기준 상태가 확인되지 않았거나 기존 실패가 의심될 때만 변경 전 작업 영역 검증을 실행해 기록한다. 확인된 기준 검증을 매번 반복하지 않는다. 변경 후에는 영향받는 검증을 수행하고 기존 실패와 새 실패를 구분한다.

## Turbo 작업과 캐시

- 현재 build는 `^build` 후 `dist/**`를 출력으로, lint는 `^lint` 후 출력 없이 실행한다. `^`는 의존 패키지의 같은 task를 뜻한다. 루트 dev는 persistent/cache:false이며 앱 내부의 실제 scripts를 실행한다.
- UI/token/config에 없는 build 스크립트가 자동 생성되는 것은 아니다. source package는 현재 앱 번들링에 포함되므로 빈 build 스크립트를 채워 넣지 않는다. 컴파일 패키지로 전환할 때만 JS/타입 exports·생성물·소비 task를 함께 설계한다.
- 변경 task는 dry-run으로 command/dependencies/outputs를 확인한다. 실행하지 않는 transit node를 검증 성공으로 세지 않는다. typecheck는 client/admin/server/UI에 script가 있고 Turbo에서는 `^typecheck` 후 출력 없이 실행한다. 테스트 task는 없다.
- 기본 inputs는 Git 관리 패키지 파일 중심이다. inputs를 지정할 때 기본 입력을 유지할 필요가 있으면 `$TURBO_DEFAULT$`를 함께 쓰고, 패키지 밖 설정/생성 입력이 해시에 반영되는지 확인한다. 공통 소스 변경이 소비자 캐시를 무효화하는지 확인 없이 캐시를 신뢰하지 않는다.
- 결과에 영향을 주는 환경 변수는 task의 env, 실제 공통 변수만 globalEnv로 관리한다. passThroughEnv는 전달 목적이며 값 변경의 캐시 무효화와 다르다. `.env`는 현재 gitignore 대상이므로 파일 기반 설정도 필요한 task inputs에 포함되는지 검토한다. Turbo가 dotenv를 대신 로드한다고 가정하지 않는다.
- 현재 명시적 env/globalEnv/inputs는 없다. 미래 VITE_* 값이나 codegen 도입 시 framework 추론과 dry-run을 확인한다. 현재 server의 tsc는 DATABASE_URL 없이 컴파일되므로 런타임 DB 비밀값을 모든 build의 hash에 무조건 넣지 않는다.
- outputs는 실제 생성물에 맞춘다. .turbo/dist/node_modules는 현재 Git 제외 대상이며 소스로 stage하지 않는다. 반대로 Drizzle SQL/snapshot/journal은 검토·버전 관리 대상이다. migration/배포/DB 쓰기를 캐시 가능한 일반 build에 묶지 않는다.
- 환경 문제를 `--env-mode=loose`, 캐시 삭제·강제 재실행만으로 해결하지 않는다. `--force`는 확인용으로 쓸 수 있지만 입력 누락을 고친 증거는 아니다.

## 변경 영향에 따른 검증

아래는 현재 존재하는 script/실행 도구다. 먼저 package.json을 재확인하고 관련 항목만 선택한다.

| 변경 범위                   | 검증 범위                                                                                                                      |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| client 또는 admin 내부      | 해당 앱 lint/build. 타입만 검사하려면 해당 앱 typecheck(app/node 모두 포함) 실행                                               |
| server 내부                 | 서버 소스는 lint/typecheck, ESM import·실행 설정 변경에는 build도 수행                                                         |
| UI 공개 API/구현            | UI lint/타입 검사, client/admin build                                                                                          |
| token                       | token lint, CSS 변경은 client/admin build와 생성 CSS 확인. 토큰 클래스 이름을 바꾸면 UI `cn` 목록도 수정                       |
| ESLint react만              | client/admin/UI lint. base 또는 관련 의존성이 바뀌면 server도 포함                                                             |
| TS react만                  | client/admin 앱 타입 검사와 UI 타입 검사. node면 server와 두 Vite config, base면 모든 소비자                                   |
| catalog/lockfile/공통 graph | 변경된 항목의 직접·전이 소비자를 찾고 해당 task 실행. 의존성 변경 작업의 승인 범위에서 frozen lockfile 검사와 peer 검사도 수행 |
| 문서만                      | 경로·명령·근거·diff 확인. 전체 build나 설치를 강제하지 않음                                                                    |

### 실제 명령과 실행 위치

아래 script 명령은 저장소 루트에서 실행한다. 일반 검증에는 설치·dev/start·DB 명령을 포함하지 않는다.

| Workspace | lint                                   | 타입 검사                                   | build                                   |
| --------- | -------------------------------------- | ------------------------------------------- | --------------------------------------- |
| client    | `pnpm --filter @mumudding/client lint` | `pnpm --filter @mumudding/client typecheck` | `pnpm --filter @mumudding/client build` |
| admin     | `pnpm --filter @mumudding/admin lint`  | `pnpm --filter @mumudding/admin typecheck`  | `pnpm --filter @mumudding/admin build`  |
| server    | `pnpm --filter @mumudding/server lint` | `pnpm --filter @mumudding/server typecheck` | `pnpm --filter @mumudding/server build` |
| UI        | `pnpm --filter @mds/ui lint`           | `pnpm --filter @mds/ui typecheck`           | 자체 script 없음                        |

client/admin의 typecheck는 아래 두 검사를 실행한다. 개별 설정만 확인하려면 해당 앱 디렉터리에서 직접 실행할 수 있다:

```sh
pnpm exec tsc --noEmit -p tsconfig.app.json
pnpm exec tsc --noEmit -p tsconfig.node.json
```

UI의 typecheck는 `tsc --noEmit -p tsconfig.json`을 실행한다. task 계획은 루트에서 `pnpm exec turbo run build lint typecheck --dry=json`으로 확인한다. 루트의 `pnpm lint`, `pnpm build`는 Turbo 전체 실행이므로 위 필터 실행과 불필요하게 중복하지 않는다.

소비자 탐색에는 manifest와 import 검색을 함께 사용한다. Turbo의 `--filter='...@mds/ui'`는 UI 및 역방향 소비자 선택에 쓸 수 있으나 실제 선택 task는 dry-run으로 확인한다. 불필요한 전역 build 대신 영향받는 패키지를 선택한다.

완료 보고에 실제 실행 task, 성공/실패, 캐시 사용 여부와 미검증 범위를 적는다. 테스트가 없는 현재 저장소에서 test 명령을 꾸며내거나 lint/typecheck를 테스트로 표현하지 않는다.

## 검사 공백과 완료 조건

- token에는 lint script만 있고 CSS를 검사하는 ESLint 설정은 없다. client/admin/server/UI에는 typecheck script가 있다. 테스트·포맷 검사 script는 없으며 eslint-config-prettier는 포맷 검사 도구가 아니다.
- vite.config.ts는 node 타입 검사에 포함되지만 lint에서는 제외된다. 서버 drizzle.config.ts는 src 밖이며 config ignore 대상이라 현재 lint/typecheck 모두 검사하지 않는다.
- UI/API의 동작 확인은 [프론트 기준](frontend.md), 서버 HTTP는 [HTTP 기준](../apps/server/src/AGENTS.md), DB는 [DB 기준](../apps/server/src/db/AGENTS.md)을 해당 작업 때 따른다. 정적 검증을 실제 동작 검증으로 보고하지 않는다.
- 변경 전후 Git 상태와 diff, `??` 파일을 확인한다. 필요한 지침·소스·테스트·migration 누락은 새 체크아웃의 재현을 깨뜨린다. 기존 사용자 변경을 되돌리거나 일괄 스테이징하지 않는다.
- 빌드 전 기존 생성물·캐시 상태를 확인하고, 생성/변경된 파일과 사용자 소스·설정 변경을 구분한다. dist/.turbo/tsbuildinfo를 임의로 삭제해 검증 문제를 숨기지 않는다.
- 하네스 변경에는 문서의 줄 수·상대 링크·진입점 도달 경로와 기존 규칙의 의미가 보존됐는지 확인한다. 명령 실행 검증이 요청됐으면 안전한 검증 명령을 실제 실행하고, DB 쓰기·설치·상시 서버는 실행하지 않은 이유를 남긴다.
