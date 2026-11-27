# API 규칙

## 기본 원칙

- **네트워크와 서버 상태에 관한 모든 것은 `src/apis/`에서만 처리**합니다.
  - 요청(fetch), 엔드포인트, query key, 응답 타입, 캐시 무효화, `onSuccess`/`onError` 등
- 사용처는 **apis가 제공하는 옵션 함수만 사용**하고, 네트워크 세부 사항을 알면 안 됩니다.
  - 왜: 엔드포인트·캐시 정책이 바뀌어도 사용처는 수정할 필요가 없어야 한다.
- apis를 import하는 곳은 **`src/pages`** 입니다. `components`, `hooks`, `utils`는 apis를 import하지 않고, 페이지가 조회한 값을 props로 받습니다. (`app.tsx`의 `queryClient` 주입은 예외)
  - 왜: 공용 영역이 데이터 출처를 알면 재사용할 수 없다.
- 조회는 **`queryOptions`**로 정의하고, 사용처에서는 **`useSuspenseQuery`**를 사용합니다.
- 변경(생성/수정/삭제)은 **`mutationOptions`**로 정의하고, 사용처에서는 `useMutation`에 그대로 넘깁니다.
- 예시 구현: `src/apis/health/`

## 파일 구조

```
src/apis/
├── instance.ts            // apiFetch (fetch 래퍼), ApiError
├── query-client.ts         // QueryClient 싱글턴, 전역 기본 옵션
├── constants/
│   ├── end-point.ts        // ENDPOINT: API 경로 상수
│   └── query-key.ts        // {DOMAIN}_QUERY_KEY: query key 팩토리
└── {domain}/              // 도메인별 폴더 (예: health)
    └── get{Domain}.ts     // 응답 타입 + {DOMAIN}_OPTIONS (queryOptions)
```

- 파일명은 camelCase, 상수는 UPPER_SNAKE_CASE, export는 named export를 사용합니다.
- 외부 HTTP 라이브러리(axios 등)를 추가하지 않습니다. 요청은 `apiFetch`만 사용합니다.
  - 왜: `apiFetch`가 `/api` prefix, JSON 직렬화, `ApiError` 변환을 한 곳에서 처리한다.

## 요청: `apiFetch`

- `apiFetch.get / post / put / patch / delete`를 사용합니다. `/api` prefix는 자동으로 붙습니다.
- 응답 데이터를 **바로 반환**합니다. (axios의 `.data` 없음)
- 4xx/5xx 응답이면 `ApiError(status, data)`를 throw합니다.
- 제네릭으로 응답 타입을 지정합니다. 예) `apiFetch.get<Health>(ENDPOINT.HEALTH)`
- 쿼리스트링은 `params`로 넘깁니다. `undefined`/`null` 값은 제외됩니다.

```ts
apiFetch.get<User[]>(ENDPOINT.USERS, { params: { page: 1 } });
apiFetch.post<User>(ENDPOINT.USERS, { name: "ella" });
```

- `fetch`를 직접 호출하지 않습니다. 실패 처리는 `ApiError`를 던져 `ErrorBoundary`가 받게 하고, `catch`로 삼키지 않습니다.

## 엔드포인트: `constants/end-point.ts`

- 모든 API 경로는 `ENDPOINT`에 정의합니다. 경로 문자열을 다른 곳에 직접 쓰지 않습니다.
- 경로 파라미터가 있으면 함수로 정의합니다.

```ts
export const ENDPOINT = {
  HEALTH: "/health",
  USERS: "/users",
  USER: (id: number) => `/users/${id}`,
} as const;
```

- 왜: 경로 문자열이 흩어지면 서버 경로 변경 시 누락이 생긴다.

## Query key: `constants/query-key.ts`

- 도메인별로 `{DOMAIN}_QUERY_KEY` 객체를 만들고, `ALL`을 루트로 한 **계층형 팩토리**로 작성합니다.
- 무효화는 상위 key(`ALL` 등)로 하위 key를 한 번에 처리합니다.
- key 배열을 다른 곳에서 직접 작성하지 않습니다.
  - 왜: key가 한 글자만 달라도 캐시가 갈라지고 무효화가 누락된다.

```ts
export const USER_QUERY_KEY = {
  ALL: ["user"],
  LIST: (params: { page: number }) => [...USER_QUERY_KEY.ALL, "list", params],
  DETAIL: (id: number) => [...USER_QUERY_KEY.ALL, "detail", id],
} as const;
```

## 조회: `queryOptions`

- 도메인 폴더에 `{DOMAIN}_OPTIONS` 객체를 만들고, 각 조회를 **`queryOptions`를 반환하는 함수**로 정의합니다.
- `queryKey`, `queryFn`, `select`, `staleTime` 등 조회 관련 옵션은 **모두 여기서** 지정합니다.
- 응답 타입은 같은 파일에 `interface`로 정의하고, 사용처에서 필요하면 `export`합니다.
  - 왜: 응답 타입과 조회 옵션은 함께 바뀌므로 같이 둔다(응집도).

```ts
// src/apis/health/getHealth.ts
import { queryOptions } from "@tanstack/react-query";
import { ENDPOINT } from "../constants/end-point";
import { HEALTH_QUERY_KEY } from "../constants/query-key";
import { apiFetch } from "../instance";

interface Health {
  status: string;
}

export const HEALTH_OPTIONS = {
  HEALTH: () =>
    queryOptions({
      queryKey: HEALTH_QUERY_KEY.HEALTH(),
      queryFn: () => apiFetch.get<Health>(ENDPOINT.HEALTH),
    }),
};
```

## 변경: `mutationOptions`

- 도메인 폴더에 `{DOMAIN}_MUTATION_OPTIONS` 객체를 만들고, 각 변경을 **`mutationOptions`를 반환하는 함수**로 정의합니다.
- **캐시 무효화/갱신, `onSuccess`/`onError`/`onSettled` 등 서버 상태 후처리는 모두 여기서** 처리합니다.
- `queryClient`는 `../query-client`의 싱글턴을 사용합니다.

```ts
// src/apis/user/postUser.ts
import { mutationOptions } from "@tanstack/react-query";
import { ENDPOINT } from "../constants/end-point";
import { USER_QUERY_KEY } from "../constants/query-key";
import { apiFetch } from "../instance";
import { queryClient } from "../query-client";

export interface CreateUserBody {
  name: string;
}

export interface User {
  id: number;
  name: string;
}

export const USER_MUTATION_OPTIONS = {
  CREATE: () =>
    mutationOptions({
      mutationFn: (body: CreateUserBody) =>
        apiFetch.post<User>(ENDPOINT.USERS, body),
      onSuccess: () =>
        queryClient.invalidateQueries({ queryKey: USER_QUERY_KEY.ALL }),
    }),
};
```

## 사용처 규칙

```tsx
// ✅ 조회 (data는 의미 있는 이름으로 바꿔서 사용)
const { data: health } = useSuspenseQuery(HEALTH_OPTIONS.HEALTH());

// ✅ 변경
const { mutate, isPending } = useMutation(USER_MUTATION_OPTIONS.CREATE());
mutate({ name }, { onSuccess: () => navigate(PATH.HOME) }); // UI 후처리만 허용
```

### 허용

- `useSuspenseQuery(XXX_OPTIONS.YYY())`, `useSuspenseQueries`, `useSuspenseInfiniteQuery`
- `useMutation(XXX_MUTATION_OPTIONS.YYY())`
- 훅이 반환한 값 사용: `data`, `refetch`, `isFetching`, `mutate`, `isPending` 등
- `mutate(vars, { onSuccess })`의 콜백에서 **UI 후처리만**: 페이지 이동, 모달 닫기, 토스트, 폼 초기화

### 금지

| 금지                                                             | 이유 / 대신                              |
| ---------------------------------------------------------------- | ---------------------------------------- |
| `useQuery`, `useQueries`, `useInfiniteQuery`                     | `useSuspense*` 사용                      |
| `useSuspenseQuery({ queryKey, queryFn })` 처럼 옵션 직접 작성    | apis의 `XXX_OPTIONS` 사용                |
| `fetch`, `apiFetch`, `ApiError`, `ENDPOINT` import               | 네트워크 세부 사항은 apis에만            |
| `queryClient`, `useQueryClient` 사용 (무효화, `setQueryData` 등) | `mutationOptions`의 `onSuccess`에서 처리 |
| query key 배열 직접 작성, `XXX_QUERY_KEY` import                 | apis 내부에서만 사용                     |
| `useMutation({ mutationFn, onSuccess })` 처럼 옵션 직접 작성     | apis의 `XXX_MUTATION_OPTIONS` 사용       |
| `isPending` / `isError`로 로딩·에러 화면 분기 (조회)             | Suspense / ErrorBoundary가 처리          |

## 로딩 / 에러 처리

- 조회 로딩은 `src/layouts/rootLayout.tsx`의 `<Suspense>`가 처리합니다.
- 조회 에러는 라우터의 `ErrorBoundary`(`src/pages/errorPage.tsx`)가 처리합니다.
- 화면 일부만 로딩/에러를 따로 보여줘야 하면, 사용처에서 `<Suspense>`를 추가로 감쌉니다. (요청 로직은 여전히 apis에)
- 전역 재시도/staleTime 등 기본값은 `queryClient.ts`에서만 변경합니다.

## 새 API 추가 순서

1. `constants/end-point.ts`에 경로 추가
2. `constants/query-key.ts`에 `{DOMAIN}_QUERY_KEY` 추가 (조회인 경우)
3. `{domain}/` 폴더에 응답 타입 + `{DOMAIN}_OPTIONS` 또는 `{DOMAIN}_MUTATION_OPTIONS` 작성
4. 변경 API면 `onSuccess`에서 관련 query key 무효화
5. 사용처에서 `useSuspenseQuery` / `useMutation`에 옵션 함수 전달

## 검증 (하네스)

아래 검색 결과가 `src/apis/` 밖에서 **0건**이어야 합니다.

- 검색 도구는 [ripgrep](https://github.com/BurntSushi/ripgrep)(`rg`)을 사용합니다. 설치: `winget install BurntSushi.ripgrep.MSVC` (Windows) / `brew install ripgrep` (macOS)

```sh
# 일반 useQuery 계열 사용
rg -n --glob '!src/apis/**' '\buse(Query|Queries|InfiniteQuery)\b' src

# 네트워크 / 캐시 직접 접근
rg -n --glob '!src/apis/**' -e '\bfetch\(' -e '\bapiFetch\b' -e '\bApiError\b' -e '\bENDPOINT\b' -e '_QUERY_KEY\b' -e '\buseQueryClient\b' src
rg -n --glob '!src/apis/**' --glob '!src/app.tsx' '\bqueryClient\b' src

# components / hooks / utils 에서 apis import
rg -n -e "from ['\"].*apis/" src/components src/hooks src/utils

# 옵션 객체를 사용처에서 직접 작성
rg -n --glob '!src/apis/**' -e 'useSuspense\w*\(\s*\{' -e 'useMutation\(\s*\{' -e '\bqueryKey\s*:' -e '\bqueryFn\s*:' -e '\bmutationFn\s*:' src
```

- 예외: `src/app.tsx`는 `QueryClientProvider`에 `queryClient`를 주입하기 위해 import할 수 있습니다.
- `pnpm build`, `pnpm lint`가 통과해야 합니다.
