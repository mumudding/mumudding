# 서버 작업 하네스

## 적용 범위와 탐색

`apps/server/**`에 적용하며 [루트 목차](../../AGENTS.md)를 먼저 읽는다.

- 서버 소스 변경: [HTTP 기준](src/AGENTS.md)를 읽는다. HTTP 코드가 아직 `app.ts`에 있으므로 빈 `routes/`에 규칙을 두지 않는다.
- DB 연결·쿼리·스키마·마이그레이션 변경: 위치에 관계없이 [DB 기준](src/db/AGENTS.md)도 읽는다. 특히 `drizzle.config.ts`, `drizzle/**`, HTTP 파일에 남은 쿼리도 해당한다.
- `src/config/env.ts` 변경: DB 설정에 영향을 주면 DB 규칙, HTTP 설정이면 HTTP 규칙을 함께 읽는다.
- 현재 사실은 코드와 manifest를 재확인한다. 의존성·공통 설정 변경은 [루트 목차](../../AGENTS.md)의 해당 규칙을 따른다.

## 현재 구현

- Express 5, TypeScript 6, Drizzle ORM + `pg` Pool + PostgreSQL. `dev`는 `tsx watch src/main.ts`, `build`는 `tsc`, `start`는 `node dist/main.js`다.
- `app.ts`는 미들웨어와 라우터를 조립하고, 단순 조회인 `/api/health`·`/api/universities`는 직접 둔다. `main.ts`는 listen과 프로세스 수명주기를 맡는다. listen 실패 시 로그 후 종료 코드 1로 끝내고, SIGTERM/SIGINT에는 새 요청 수신을 멈춘 뒤(`server.close`) Pool을 닫는다(`db.$client.end()`). 10초 안에 끝나지 않으면 종료 코드 1로 강제 종료한다.
- `src/config/env.ts`는 dotenv 로딩과 환경값 검증(DATABASE_URL 필수, PORT 정수 범위, CORS_ORIGINS, ADMIN_API_ENABLED), `src/db/client.ts`는 Pool/Drizzle 생성과 유휴 연결 오류 로깅, `src/db/schema.ts`는 테이블 정의를 담당한다.
- `routes/common/`: 학식 조회 API(식당 정보, 주간 메뉴). `routes/client/`: 건의 제출 API. `routes/admin/`: 관리자 주간 메뉴 교체 API. 라우트는 요청 검증·조회/도메인 작업 호출·응답만 하며 별도 controller 계층은 없다.
- `services/weekly-menus.ts`: 식당 하나·주 하나의 메뉴 교체 트랜잭션. DB 행을 반환하고 HTTP를 모른다.
- `middleware/error-handler.ts`: 404와 공통 오류 응답. `lib/`: 입력 검증(`validate.ts`), 날짜 계산(`dates.ts`), 표기 정리(`menu-text.ts`), `HttpError`, 도메인 오류(`domain-error.ts`).
- `db/queries/`: 도메인별 조회 — `restaurants.ts`(식당·코너·품목, `toCornerResponse`), `menus.ts`(주 범위 메뉴, `toMenuResponse`), `calendar.ts`(휴무일), `feedbacks.ts`(건의 저장). repository, 테스트 러너, 런타임 검증 라이브러리는 없다.

## 책임과 확장 기준

- `app.ts`는 미들웨어와 라우트 조립, `main.ts`는 포트 바인딩·시작 실패·종료 수명주기의 진입점으로 유지한다. HTTP 테스트가 listen을 강제하지 않게 하기 위해서다.
- `config/`는 검증된 환경값을 제공한다. DB 연결·쿼리는 `db/`가 맡는다. 설정 조회 때문에 쿼리를 실행하거나 HTTP 응답을 만들지 않는다.
- 현재 두 라우트 때문에 모든 계층을 만들지 않는다. 단순 단일 조회는 기존 핸들러에 둘 수 있다. 라우트가 늘면 URL/메서드/미들웨어 연결은 `routes/`, 요청 해석·응답은 `controller/`로 분리한다. 단순 위임만 남는 분리는 보류한다.
- 여러 테이블 쓰기·재사용되는 도메인 정책·여러 작업 조합이 생기면 해당 작업 단위 함수를 분리한다. 이것이 service 도입의 근거다. 쿼리 재사용이나 독립적인 영속성 책임이 실제로 생길 때 `db/`의 도메인별 쿼리 모듈을 도입하고, CRUD를 감싸는 범용 repository는 만들지 않는다.
- 의존 방향은 HTTP → 필요한 도메인 작업/DB 쿼리 → DB client/schema → 환경 설정이다. DB·도메인 코드에서 Express Request/Response나 app/main을 import하지 않는다. 순환 의존과 HTTP에 묶인 테스트를 방지한다.
- `model/`을 Drizzle 테이블의 복제 타입 저장소로 채우지 않는다. DB 타입은 schema에서 추론하고, 실제로 다른 도메인/API 계약만 별도로 정의한다. 함께 바뀌는 타입과 로직은 가깝게 둔다.

## 타입·비동기·코드 흐름

- NodeNext ESM 실행 계약을 유지한다. 상대 TS 소스 import의 `.js` 경로는 빌드된 Node 실행을 위한 것이므로 임의로 제거하지 않는다.
- 상속한 `strict`, `noUncheckedIndexedAccess`를 유지한다. `unknown` 입력을 좁히고 null/undefined를 실제 데이터에 맞춰 처리한다. 타입 오류가 나면 데이터 흐름을 먼저 고치며 설정 완화·불필요한 단언으로 덮지 않는다.
- 필요한 비동기 작업은 await/return한다. 별도로 시작한 작업에는 오류 처리와 종료 책임을 정한다. 오류를 빈 catch, 성공 응답, 기본 데이터로 바꾸지 않는다.
- 조기 반환으로 실패 흐름을 단순화하고 함수 이름에 실제 작업을 표현한다. 책임이 다른 코드는 나누되 길이만으로 분리하지 않는다.

## 검증과 완료 조건

정적 검사 명령·소스와 실행 설정별 검증 범위·공통 설정 소비자 검사는 [검증 절차](../../rules/verification.md)를 따른다. 명령 존재 여부는 작업 시 package.json으로 재확인한다.

- `drizzle.config.ts`는 현재 tsconfig의 `include: ["src"]` 밖이며 ESLint의 `*.config.*` ignore 대상이다. 위 명령이 이 파일까지 검사했다고 보고하지 않는다.
- 현재 테스트 스크립트/프레임워크가 없다. `pnpm test` 같은 명령을 만들어 적지 않는다. API 변경에는 정상 응답, 잘못된 입력, 없는 자원, 내부 실패를 검증하고 버그 수정에는 재현 케이스를 남긴다. 환경이 없으면 미검증으로 보고한다.
- 테스트 도입은 별도 제안한다. 최소 후보는 Node 내장 test runner + HTTP 요청 검증이며 필요하면 Supertest를 검토한다. 테스트 위치는 서버 내부 `test/` 또는 대상 옆 파일 중 실행 방식과 tsconfig 포함 범위를 정한 뒤 선택한다. 문서 작업만으로 설치하지 않는다.
- DB 검증은 별도 테스트 DB에서만 한다. 데이터가 있는 개발/운영 DB에 테스트 쓰기·초기화를 하지 않는다. 상세 마이그레이션 절차는 DB 문서를 따른다.
- 문서만 변경했다면 링크·명령·현재 코드와의 일치, diff를 검사한다. DB 연결이나 마이그레이션 실행은 문서 검증 조건이 아니다.
