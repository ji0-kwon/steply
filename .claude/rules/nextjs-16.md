---
paths:
  - "app/**"
  - "components/**"
  - "lib/**"
  - "proxy.ts"
  - "next.config.ts"
---

# Next.js 16 (알던 Next.js와 다르다)

`AGENTS.md`의 규칙: **코드를 쓰기 전에 `node_modules/next/dist/docs/`의 해당 문서를 읽는다.** 폐기(deprecation) 안내를 따른다. 배경은 `CLAUDE.md` 3번.

## 이 프로젝트의 설정 (`next.config.ts`)
- `cacheComponents: true`, `partialPrefetching: true`, `experimental.agentFeedback: true`가 켜져 있다.
- 캐시는 `use cache` 지시어 중심이다. 이 지시어를 쓰는 함수·컴포넌트는 `async`여야 한다.
- 쿠키·헤더·로그인 상태처럼 **요청 시점에 읽는 값은 캐시 범위 밖에서 읽고**, 필요하면 인자로 넘긴다. 이런 값은 미리 렌더링되는 부분에 넣을 수 없어 `<Suspense>` 뒤에서 읽는다.
- `middleware`는 폐기되어 **`proxy`로 이름이 바뀌었다.** `middleware.ts`를 만들지 않고 `proxy.ts`를 쓴다.

## 작업별로 읽을 문서 (`node_modules/next/dist/docs/01-app/` 아래)
| 하는 일 | 문서 |
|---|---|
| 캐시 | `03-api-reference/01-directives/use-cache.md`, `01-getting-started/09-revalidating.md`, `02-guides/migrating-to-cache-components.md` |
| 로그인 상태 | `02-guides/authentication.md`, `02-guides/authentication-with-cache-components.md`, `03-api-reference/04-functions/cookies.md` |
| 로그인 필요 화면 | `01-getting-started/16-proxy.md`, `03-api-reference/03-file-conventions/proxy.md` |
| 데이터 가져오기 | `01-getting-started/06-fetching-data.md`, `02-guides/data-security.md` |
| 폼·저장 버튼 | `02-guides/forms.md` |
| 환경변수 | `02-guides/environment-variables.md` |
| 주소(`[id]`) | `03-api-reference/03-file-conventions/dynamic-routes.md` |
| 오류·로딩 | `01-getting-started/10-error-handling.md`, `03-api-reference/03-file-conventions/error.md`, `loading.md` |
| 미리 불러오기 | `02-guides/prefetching.md`, `02-guides/optimizing-prefetching.md` |

## 기본 습관
- 기본은 **서버 컴포넌트**. `'use client'`는 클릭·입력처럼 꼭 필요한 조각에만 쓰고 작게 유지한다.
- 문서를 읽지 않고 알던 방식으로 캐시·쿠키·라우팅을 쓰지 않는다. 문서와 코드가 다르면 문서가 아니라 사용자에게 먼저 알린다.
- `any`, `// @ts-ignore`, 빌드 오류를 숨기는 설정(`ignoreBuildErrors` 등), lint 규칙 끄기를 하지 않는다.
