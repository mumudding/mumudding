# Drizzle / PostgreSQL 규칙

## 범위와 현재 상태

[루트 목차](../../../../AGENTS.md) → [서버](../../AGENTS.md) → [HTTP 기준](../AGENTS.md)를 읽은 뒤 적용한다. `db/**`뿐 아니라 다른 위치의 쿼리, `drizzle.config.ts`, `drizzle/**` 변경에도 적용한다.

- `client.ts`는 `pg.Pool(max: 10)` 하나와 Drizzle 객체를 모듈 단위로 생성한다. Pool `error` 리스너가 쉬는 연결의 오류를 로그로 남긴다.
- `schema.ts`의 테이블은 universities, restaurants, corners, corner_items, daily_menus, holidays, feedbacks다. enum은 `meal_type`, `menu_type`(daily/fixed)이다.
- 무결성은 DB 제약으로 보호한다. 식당 code와 (대학, 이름)은 unique, daily_menus의 (코너, 날짜)도 unique다. corners에는 운영 시간 check, 피드백에는 선택지 1개 이상 check가 있다. FK는 restrict이거나, 코너 삭제 시 품목·메뉴가 cascade로 삭제된다.
- `queries/`는 도메인별 조회 모듈이다: `restaurants.ts`(식당·코너·품목, `toCornerResponse`), `menus.ts`(주 범위 메뉴, `toMenuResponse`), `calendar.ts`(휴무일), `feedbacks.ts`(건의 insert). 조회는 필요한 범위로 batch 조회해 N+1을 피한다.
- `seed.ts`(`db:seed`)는 대학·식당·코너·고정 품목을 하나의 트랜잭션으로 upsert하며, 여러 번 실행해도 결과가 같다. 날짜별 메뉴는 넣지 않는다. 실행 후 `finally`에서 직접 Pool을 닫는다.
- 마이그레이션은 `drizzle/0000_*`, `0001_*`과 snapshot/journal이 있다. 실제 DB 적용 여부는 파일만으로 알 수 없다.

## 연결과 의존성

- 환경 값 검증은 `config/env.ts`, 연결 생성은 `db/client.ts`, HTTP 상태 변환은 HTTP 경계가 맡는다. DB 함수는 req/res를 받지 않는다.
- 기존 Pool/Drizzle 객체를 재사용한다. 요청마다 Pool을 만들면 동시 요청 시 연결 한도를 소모한다. max 값은 배포 인스턴스 수와 PostgreSQL 연결 한도를 보고 정한다.
- Pool idle-client error와 HTTP listen 실패는 요청 오류 처리와 별개다. Pool `error`는 `client.ts`의 리스너가 로그로 남긴다. 리스너가 없으면 프로세스가 종료되므로 제거하지 않는다. 종료는 `main.ts`가 맡는다: `server.close`로 요청 수신을 멈추고, 진행 중 요청이 끝나면 `db.$client.end()`를 호출하며, 실패하거나 10초를 넘기면 종료 코드 1로 끝낸다. CLI 스크립트(`seed.ts`)는 `finally`에서 직접 Pool을 닫는다.
- 직접 Pool client를 빌리면 finally에서 반환한다. Drizzle이 관리하는 트랜잭션 연결을 임의로 해제하지 않는다.

## 스키마와 타입

- 테이블 정의의 원본은 `src/db/schema.ts`다. 도메인별 스키마 파일이 필요해지면 실제 규모에 맞춰 나누고 Drizzle Kit schema 경로도 함께 확인한다.
- 기존 SQL 테이블명 `universities`를 유지한다. 새 DB 식별자는 snake_case, TS 속성은 프로젝트의 camelCase를 기준으로 명시적으로 매핑한다. 이름 변경은 데이터 마이그레이션 영향이 있으므로 단순 정리로 수행하지 않는다.
- 저장/조회 타입은 `typeof table.$inferInsert`, `$inferSelect` 또는 Drizzle InferInsertModel/InferSelectModel에서 추론한다. insert 타입과 select 타입을 바꿔 쓰거나 같은 컬럼 타입을 수동 복제하지 않는다.
- DB 타입은 런타임 입력 검증도 API 계약도 아니다. 클라이언트가 identity id나 내부 필드를 지정할 수 없도록 입력 허용 필드를 좁힌다. 응답의 직렬화·날짜·null 의미를 따로 검토한다.
- 필수성·유일성·외래키 같은 무결성은 DB 제약으로 보호한다. 사전 조회만으로 unique를 보장하면 동시 요청에서 깨지므로 알려진 제약 위반 처리도 필요하다.

## 쿼리와 원자성

- Drizzle 조건식/파라미터 바인딩을 사용한다. 입력을 문자열 SQL에 이어 붙이거나 sql.raw에 넣지 않는다. 동적 정렬 컬럼 같은 식별자는 허용 목록으로 선택한다.
- 조회는 필요한 컬럼과 범위를 정한다. 현재 전체 universities 조회에 페이지네이션 계약을 임의로 추가하지 말고 소비자와 합의한다. 반복 조회는 batch/join을 검토하여 N+1을 피한다.
- 함께 성공해야 하는 여러 쓰기는 하나의 도메인 작업에서 db.transaction으로 묶고 내부 쿼리는 tx를 사용한다. 한 statement 때문에 습관적으로 transaction을 덧붙이지 않는다.
- 쓰기의 전제 조건(존재 여부, 타입 등)은 트랜잭션 안에서 확인한다. 같은 대상에 "삭제 후 다시 삽입"하는 교체가 동시에 실행될 수 있다면, 부모 행을 `.for("update")`로 잠가 순서대로 처리한다. 예: `replaceRestaurantWeekMenus`는 그 식당의 코너 행을 잠그고, 저장 결과는 `insert ... returning()`으로 받아 같은 요청의 쓰기만 응답한다.
- DB 변경과 외부 HTTP 요청은 같은 원자적 작업이 아니다. 네트워크 대기 동안 잠금을 잡지 않도록 분리하고 필요하면 실패 복구·중복 실행 정책을 설계한다. 근거 없이 재시도하지 않는다.
- DB 오류는 DB 맥락에서 분류하고 HTTP 경계에서 상태 코드로 변환한다. 원본 SQL 오류를 응답하지 않고, 예상하지 못한 오류를 성공/빈 결과로 삼키지 않는다.

## 마이그레이션

- `drizzle.config.ts`는 CLI 진입점으로 별도 dotenv/DB URL 검증을 사용한다. 런타임 env와 중복이라는 이유로 Pool을 생성하는 앱 모듈을 CLI에 import하지 않는다. 값 검증 공유가 필요하면 부작용 없는 부분만 추출한다.
- 스키마 변경 시 `pnpm --filter @mumudding/server db:generate`로 생성된 SQL·snapshot·journal을 함께 검토한다. 이 명령도 파일을 쓰므로 문서 점검만을 위해 실행하지 않는다.
- 이미 적용된 migration은 수정하지 않고 새 migration으로 교정한다. 적용 여부가 불명확하면 확인 전까지 기존 파일을 수정하지 않는다. 컬럼 축소·NOT NULL·UNIQUE 추가에는 기존 데이터의 변환/검증 계획도 포함한다.
- `pnpm --filter @mumudding/server db:migrate`는 실제 DB를 변경한다. 대상 환경과 실행 권한을 확인한 경우에만 실행한다. 개발·테스트·운영 DATABASE_URL을 구분하되 비밀값을 출력하지 않는다.
- DROP/TRUNCATE, 데이터 삭제, reset, drizzle-kit push/강제 동기화는 정상 검증 절차가 아니다. 데이터 손실 가능 변경에는 정확한 대상·영향·복구 계획을 제시해 사전 승인을 받는다.
- `db:studio`도 데이터 편집이 가능한 도구다. 연결 대상 확인 없이 열거나 상태 확인 목적으로 쓰기를 실행하지 않는다.

## 검증과 완료 조건

[검증 절차](../../../../rules/verification.md)의 서버 lint/typecheck 외에 schema·SQL·metadata의 변경이 맞는지 확인한다. 승인된 별도 테스트 DB에서 migration 적용 및 쿼리 정상/실패·제약 위반·트랜잭션 롤백을 검증한다. 실제 DB 검증 없이 타입 검사만 통과하면 그 한계를 보고한다. 현재 DB 테스트 환경과 테스트 runner는 없으므로 임의로 DB 생성/초기화하거나 존재하지 않는 테스트 명령을 적지 않는다.

Pool 수명주기 근거: https://node-postgres.com/features/pooling
