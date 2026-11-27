# HTTP 및 서버 소스 규칙

## 범위

[서버 기준](../AGENTS.md)을 먼저 읽는다. `src/**`의 HTTP 경계와 앱 구성을 다루며, DB 작업에는 [DB 기준](db/AGENTS.md)를 추가로 읽는다. DB/환경 모듈에 HTTP 책임을 부여하는 문서가 아니다.

## 현재 계약과 미해결 사항

- `GET /api/health`는 `{ "status": "ok" }`를 반환하며 DB readiness 검사는 아니다. 앱 import 시 DATABASE_URL은 필요하다.
- `GET /api/universities`는 Drizzle로 읽은 행 배열을 그대로 반환한다. 페이지네이션·정렬 계약은 없다.
- `GET /api/restaurants`(`routes/common/restaurants.ts`): 식당 정보 배열(id 순) `[{ code, name, location, source{url,label}|null, corners[{ id, name, cardName, mealType, menuType, toggleKey, hours{start,end,fridayEnd}|null("HH:MM"), location, priceText, note, items[{ name, caption, price }] }] }]`. 드물게 바뀌는 데이터다.
- `GET /api/menus?weekStart=`(`routes/common/menus.ts`): 전 식당의 한 주(월~일) 메뉴와 휴무일 `{ weekStart, weekEnd, holidays[], menus[{ cornerId, date, tag, main, caption, sides }] }`. `weekStart`는 월요일이어야 하며(아니면 400), 생략하면 서울 기준 이번 주 월요일이다. 화면용 그룹핑(끼니/코너 토글)과 운영 상태 계산은 client가 한다.
- `POST /api/feedbacks`(`routes/client/feedbacks.ts`): body `{ badOptions[], goodOptions[], badEtc?, goodEtc? }`. 선택지는 두 배열 합쳐 1개 이상(각 10개·100자, 중복 불가), 기타는 300자이며 빈 문자열은 null로 저장한다. `201 { id, createdAt }`.
- `PUT /api/admin/restaurants/:code/weeks/:weekStart/menus`(`routes/admin/menus.ts`): body `{ corners: [{ cornerId, menus: [{ date, tag?, main, caption?, sides[] }] }] }`. 한 트랜잭션에서 그 식당의 **모든 daily 코너**의 그 주(월~일) 메뉴를 지우고 body의 메뉴로 채운다(body에 없는 코너는 빈 주가 됨). 저장 전에 `lib/menu-text.ts`로 표기를 정리하고(태그 `*` 제거, `*` → `·`) 정리된 값으로 길이를 다시 확인한다. 응답 `{ restaurantCode, weekStart, weekEnd, menus[{ cornerId, date, tag, main, caption, sides }] }`. 없는 식당 404, 다른 식당·고정 코너 id와 길이 초과는 400.
- 관리자 API는 `ADMIN_API_ENABLED=true`일 때만 연결되며 인증이 없다. 로컬에서만 설정하고, 관리자 앱 배포 전에 인증을 붙인다.
- 미들웨어는 CORS → JSON → 라우트 → `notFoundHandler` → `errorHandler` 순서다(`app.ts`).

## 요청과 응답

- 새 Router는 URL/HTTP 메서드와 미들웨어를 연결한다. Controller를 분리했다면 요청 해석·상태 코드·응답을 담당하게 한다. 도메인 작업의 경계는 서버 문서의 분리 기준으로 결정한다.
- body/query/params는 외부 입력이다. TypeScript 타입 지정만으로 검증됐다고 보지 않는다. 필요한 필드·형식·범위·허용 값을 런타임에서 확인하고 검증된 값만 DB 함수에 넘긴다. 검증은 `lib/validate.ts`의 작은 함수로 하며 실패하면 `HttpError(400)`을 던진다. 검증 라이브러리는 임의로 설치하지 않는다.
- 성공 응답 형태, null과 누락, 상태 코드와 필드 변경은 API 계약 변경이다. client/admin 및 실제 소비처를 검색하고 영향을 보고한다. 기존 행 배열을 이유 없이 `{ data: ... }`로 감싸지 않는다.
- 새 API는 메서드 의미에 맞는 상태 코드를 정하고 잘못된 입력/미존재/알려진 충돌을 구분한다. 모든 DB 실패를 400 또는 409로 바꾸지 않는다. 테이블 전체를 응답으로 내보내는 경우 새 컬럼의 외부 노출 영향을 검토하고 필요한 컬럼을 명시한다.

## 미들웨어와 오류

- 목표 등록 순서는 CORS 등 공통 요청 처리 → body parser → 라우트 → 필요한 404 처리 → 공통 에러 핸들러다. 에러 핸들러는 앞으로 전달된 오류만 받으므로 라우트 뒤에 둔다. CORS를 앞에 두어 오류 응답에도 헤더가 적용되게 한다.
- Express 5는 핸들러가 반환한 Promise의 rejection/throw를 next로 전달한다. 이를 위해 일괄 async wrapper를 추가하지 않는다. 타이머·이벤트·반환하지 않은 Promise 오류는 자동 전달 대상이 아니므로 명시적으로 처리한다.
- catch는 알려진 오류를 변환하거나 리소스를 정리할 이유가 있을 때 사용한다. 같은 오류를 next하고 다시 throw하지 않는다. 응답 후에는 처리 흐름을 끝내 중복 전송을 막는다.
- 공통 에러 핸들러의 네 인자를 유지하고, headersSent이면 next(error)로 넘긴다. 알려진 입력 오류는 검증된 상태와 안전한 메시지, 내부 오류는 일반화된 500 응답으로 처리한다. stack/SQL/연결 문자열/요청의 비밀 필드를 응답하거나 원본 그대로 로깅하지 않는다.
- 오류 응답은 `{ message }` 하나다. `middleware/error-handler.ts`가 상태 코드를 정한다: `HttpError`는 그 status, service의 도메인 오류(`lib/domain-error.ts`)는 `NotFoundError` 404·`InvalidOperationError` 400, body-parser 4xx는 그 status, PostgreSQL 23505·23503은 409, 그 외는 로그 후 500. service는 상태 코드를 모른다.
- 범용 예외 클래스 계층이나 응답 프레임워크를 선제 도입하지 않는다.

## 환경과 보안

- 런타임 환경 접근은 `config/env.ts`에 모은다. 시작 시 DATABASE_URL 존재와 PORT 정수 범위(1~65535)를 검증하고, 실패하면 import 단계에서 throw한다. 새 환경값도 같은 방식으로 시작 시 검증한다.
- CORS 허용 origin은 `CORS_ORIGINS`(쉼표 구분)로 정한다. 기본값은 로컬 client(5173)·admin(5174)이며, 배포 환경에서는 실제 origin을 명시한다. CORS는 인증·인가가 아니다.
- 공개 범위, 개인정보, 관리자 쓰기 API가 추가되면 인증·인가·Rate Limiting 필요성을 구체적으로 평가한다. 빈 구조만 만들어 보안이 구현된 것으로 보고하지 않는다.

## 검증

[검증 절차](../../../rules/verification.md)의 lint/typecheck/build 기준을 따른다. HTTP 변경에는 상태 코드·Content-Type·응답 body·오류 전파·CORS를 실제 요청으로 확인한다. 앱 import 시 Pool이 만들어지므로 테스트용 환경을 준비하고 main.ts를 무조건 import하여 서버를 띄우지 않는다. 테스트가 확보되지 않았으면 검증한 범위와 누락을 명시한다.

기술 근거: https://expressjs.com/en/guide/error-handling/
