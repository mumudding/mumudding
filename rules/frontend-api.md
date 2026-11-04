# API 요청과 서버 상태

## 범위와 현재 상태

두 앱의 네트워크/서버 상태 변경에 적용한다. [루트 목차](../AGENTS.md)·대상 앱·[프론트 공통](frontend.md)을 먼저 읽는다. 패키지/설치 정책은 [의존성 관리](dependencies.md)를 따른다.

client는 TanStack Query 5.105.1과 Provider, `src/shared/apis/query-client.ts`만 갖고 실제 query/mutation은 없다. 전역 query 기본값은 retry:1, refetchOnWindowFocus:false이며 staleTime/gcTime은 별도 설정하지 않았다. admin에는 Query 라이브러리도 없다. 아래는 앞으로 요청 기능을 작성할 기준이지 이미 구현된 패턴이 아니다.

## 네트워크 경계

- client 요청 함수·엔드포인트 타입·query options는 `shared/apis`에서 기능별로 가까이 둔다. 요청 함수와 hook/options를 필요 이상으로 파일마다 쪼개지 않는다. admin의 위치는 첫 기능에서 정한다. client의 파일을 admin에서 직접 import하지 않는다.
- 요청 함수는 URL/HTTP 메서드/직렬화/응답 해석/오류를 담당하며 UI, toast, navigate를 호출하지 않는다. 화면은 네트워크 세부 사항보다 필요한 입력과 결과를 사용하게 한다.
- 별도 HTTP 라이브러리는 현재 없다. fetch를 쓰면 HTTP 실패도 resolve된다는 점을 반영해 response.ok와 상태를 검사하고, 빈 body/비JSON 오류를 고려한다. 응답을 `as DTO`로 단언해 런타임 검증을 대신하지 않는다. 필요한 구조 검증을 두고 라이브러리는 승인 없이 설치하지 않는다.
- API DTO와 화면 전용 가공 값은 구분하되 같은 구조를 이름만 바꿔 복제하지 않는다. 서버 DB 행 타입이 곧 외부 응답 계약이라고 가정하지 않는다.
- 네트워크·검증·인증·서버 실패를 사용처가 구분할 최소 오류 정보를 정한다. 취소를 일반 실패 토스트로 표시하거나 내부 오류/비밀값을 사용자에게 노출하지 않는다. 범용 응답 래퍼를 먼저 만들지 않는다.

## API 소비 범위의 미정 사항

A3: 도메인 컴포넌트/훅이 API options를 직접 소비할 수 있는지는 미정이다. 공통 UI가 도메인/API 구현을 모르게 하는 현재 경계는 유지한다. 네트워크와 캐시 정책의 소유자가 API 영역이라는 원칙과, 그 options를 어디서 호출할 수 있는지는 구분한다.

미정인 동안에는 주변 코드의 기존 방식을 따르고, 새 방식이 필요하면 확인을 요청한다. 현재 두 앱에는 실제 조회/변경 사용처가 없으므로 첫 도메인 소비 위치를 결정할 때 확인한다. 조회를 모두 Suspense로 강제하는 정책도 새로 확정하지 않고 아래의 조건별 선택 기준을 유지한다.

## Query와 캐시 계약

- client QueryClient는 현재 안정적인 인스턴스를 재사용한다. 렌더마다 새로 만들면 캐시가 분리되므로 금지한다. 서버 데이터는 Query cache, 선택/모달/입력은 해당 UI state가 소유한다.
- query key는 자원 + 조회 결과에 영향을 주는 ID/필터/페이지 등 직렬화 가능한 입력으로 정한다. 서로 다른 응답 형태(목록/상세/infinite)를 같은 key에 넣지 않는다. key가 늘거나 invalidation 재사용이 생기면 도메인별 작은 key factory를 같은 API 영역에 둔다. key 하나 때문에 범용 factory 프레임워크를 만들지 않는다.
- 설치된 버전은 queryOptions/mutationOptions를 제공한다. Query 함수와 key를 묶거나 여러 소비처/prefetch에서 타입 추론을 공유할 때 활용한다. 단순 useQuery 호출 하나를 감싸는 custom hook을 자동 생성하지 않는다.
- staleTime은 최신성 요구, gcTime은 비활성 캐시 보관 필요를 근거로 정한다. 오류를 숨기려고 Infinity, 반복 refetch, 무근거 polling을 추가하지 않는다. 현재 retry/focus 정책 변경도 기존 화면 영향과 요청 횟수를 검증한다.
- 필수 입력이 준비되지 않은 일반 조회는 useQuery의 enabled 또는 버전에 맞는 skipToken을 검토한다. 화면에서 로딩/실패/빈 결과/백그라운드 갱신을 구분하여 기존 데이터를 불필요하게 지우지 않는다.
- useSuspenseQuery는 Suspense fallback·에러 경계·재시도/reset 동작과 데이터 준비 시점을 설계한 화면에서 선택한다. 현재 앱에 경계가 없으므로 조회 전체에 강제하지 않는다. useSuspenseQuery는 enabled/placeholderData를 지원하지 않으며 취소에도 제약이 있으므로 일반 Query 정책을 그대로 복사하지 않는다.
- 일반 Query의 AbortSignal을 요청 함수와 fetch에 전달해 취소가 실제 요청 수명에 연결되게 한다. 이전 검색 결과가 최신 입력을 덮는지, 불필요한 중복 요청과 직렬 waterfall이 있는지 확인한다.

## Mutation과 후처리

- API 영역은 쓰기와 관련 key 갱신/무효화 정책을 소유한다. 페이지는 닫기/선택 해제/이동 같은 UI 후처리를 소유한다. 동일 invalidation을 hook과 화면 양쪽에서 중복 실행하지 않는다.
- 응답이 확정된 최신 데이터일 때만 정확한 key를 setQueryData로 갱신한다. 목록 정렬/집계/서버 계산을 알 수 없으면 관련 범위를 invalidate한다. 전역 캐시 전체 refetch를 기본값으로 삼지 않는다.
- 후속 화면이 갱신된 데이터를 요구하면 invalidation Promise를 기다릴지 결정한다. mutateAsync는 오류를 처리하고, 중복 제출은 pending 상태와 실제 요청 흐름에서 방지한다. UI 버튼 잠금만으로 서버 쓰기의 멱등성을 보장한다고 주장하지 않는다.
- 낙관적 업데이트는 실제 UX 이득이 있을 때 선택하고 관련 요청 취소·이전 값 snapshot·rollback·재검증·동시 mutation 충돌을 설계한다. 읽기 위주의 초기 화면에 미리 넣지 않는다.
- 편집 초안을 서버 데이터로 초기화할 때 refetch가 사용자 입력을 덮지 않도록 dirty/저장/취소 정책을 정한다. 이를 effect 추가로만 해결하지 않는다.

## 변경 검증

endpoint/요청·응답·오류 형식/key/캐시 정책을 바꾸면 두 앱의 소비처를 검색한다. 같은 API를 두 앱이 사용해도 각각의 QueryClient는 별개이며 한 앱 invalidate로 다른 앱이 갱신되는 것은 아니다.

가능한 환경에서 요청 URL·payload, 정상/실패/취소, 로딩/빈 상태, 재시도, 변경 후 캐시와 UI 갱신, 중복 요청/제출 여부를 확인한다. 정적 검증은 [검증 절차](verification.md)를 따른다. 현재 테스트 runner가 없어 자동 테스트 통과를 보고할 수 없다. 검증 미실행은 명시하고 설치를 자동 진행하지 않는다.

기술 근거: https://tanstack.com/query/latest/docs/framework/react/guides/suspense
