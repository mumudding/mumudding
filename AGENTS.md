# 머먹띵 작업 안내

## 범위와 레포 개요

이 문서는 저장소 전체의 탐색 진입점이다. 현재 구성은 pnpm workspace(`apps/*`, `packages/*`) + Turborepo다. 실제 패키지명과 실행 명령은 각 `package.json`을 기준으로 한다.

`apps/`는 실행·배포되는 진입점(client/admin: React + Vite, server: Node + Express), `packages/`는 import해서 사용하는 라이브러리와 공통 설정이다. 앱/설정 scope는 `@mumudding`, 디자인 시스템은 현재 `@mds/ui`, `@mds/token`이며 폴더명은 `mds-token` 단수다. catalog는 현재 부분 적용되어 있다.

## 작업별 읽기 순서

먼저 공통 작업 절차를 읽고 대상 영역의 문서를 선택한다. 하위 파일 자동 로딩 여부에 의존하지 않으며, 폴더 밖 공통 규칙도 명시적으로 읽는다. 프론트나 공통 패키지 변경에는 서버 전용 규칙을 적용하지 않는다.

| 언제 읽는가                                      | 문서                                                                |
| ------------------------------------------------ | ------------------------------------------------------------------- |
| 모든 작업의 시작·권한 판단·변경 보존             | [공통 작업 절차](rules/workflow.md)                                 |
| 새 앱/패키지 배치·공통화·공개 API·의존 방향 결정 | [패키지 경계](packages/AGENTS.md)                                   |
| package.json·catalog·lockfile·새 의존성 변경     | [의존성 관리](rules/dependencies.md)                                |
| TypeScript·ESLint 설정 선택·상속·override 변경   | [공통 설정](rules/configuration.md)                                 |
| 검증 범위 선택·명령 실행·Turbo·빌드/캐시 변경    | [검증 절차](rules/verification.md)                                  |
| 학생용 앱 변경                                   | [client](apps/client/AGENTS.md)                                     |
| 관리자 앱 변경                                   | [admin](apps/admin/AGENTS.md)                                       |
| React 구조·렌더링·상태·훅 설계                   | [프론트 공통](rules/frontend.md)                                    |
| 프론트 API 요청·서버 상태 변경                   | [프론트 API](rules/frontend-api.md)                                 |
| 앱/UI 컴포넌트·Props·접근성 변경                 | [컴포넌트 기준](packages/mds-ui/AGENTS.md)                          |
| 앱/UI 스타일·디자인 토큰 변경                    | [토큰·스타일 기준](packages/mds-token/AGENTS.md)                    |
| 서버 변경                                        | [서버](apps/server/AGENTS.md); 이 문서에서 HTTP·DB 상세 문서로 연결 |

## 도구별 진입점

목차 원본은 이 파일 하나다. [CLAUDE.md](CLAUDE.md)는 이 파일을 import하며, `.cursor/rules/`는 적용 경로별 탐색 안내만 제공한다. 자동 발견과 링크를 따라 읽는 것은 다르므로, 필요한 규칙이 로드됐다고 추측하지 않는다.
