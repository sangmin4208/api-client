# @sangmin4208/api-client

**Type-safe API client with Zod validation**

TypeScript API 클라이언트 라이브러리입니다. Zod 스키마를 사용한 타입 안전성과 런타임 검증을 제공합니다.

## 주요 기능

- 🔧 **Type-safe**: TypeScript와 Zod 스키마 기반 타입 안전성
- 🛡️ **Runtime Validation**: 요청/응답 데이터 검증
- 🔁 **자동 재시도**: 설정 가능한 재시도 로직
- 🔌 **Interceptors**: 요청/응답 인터셉터 지원
- 📝 **Logging**: 선택적 자동 로깅
- ⚙️ **Hooks**: 요청/응답/에러 훅 지원
- 🔑 **Authentication**: Bearer 토큰 자동 처리

## 설치

```bash
# Bun
bun install @sangmin4208/api-client

# npm
npm install @sangmin4208/api-client

# yarn
yarn add @sangmin4208/api-client
```

## 빠른 시작

### 1. 클라이언트 생성

```typescript
import { createApiClient, z } from '@sangmin4208/api-client';

const client = createApiClient({
  baseURL: 'https://api.example.com',
  timeout: 5000,
  retries: 2,
  autoLogging: true,
  getAccessToken: () => 'your-access-token',
});
```

### 2. 스키마 정의

```typescript
const UserSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string().email(),
});

const PostSchema = z.object({
  id: z.number(),
  title: z.string(),
  body: z.string(),
  userId: z.number(),
});
```

### 3. API 호출

```typescript
// GET 요청
const user = await client.request({
  requestConfig: {
    endpoint: {
      url: '/users/1',
      method: 'GET',
      auth: true,
    },
  },
  responseConfig: {
    schema: UserSchema,
  },
});

// POST 요청
const newPost = await client.request({
  requestConfig: {
    endpoint: {
      url: '/posts',
      method: 'POST',
      auth: true,
    },
    body: {
      title: 'New Post',
      body: 'Post content',
      userId: 1,
    },
    bodySchema: PostSchema,
  },
  responseConfig: {
    schema: PostSchema,
  },
});
```

## API 참조

### createApiClient(config)

새로운 API 클라이언트 인스턴스를 생성합니다.

#### Configuration Options

```typescript
interface ApiClientConfig {
  baseURL?: string;           // 베이스 URL
  timeout?: number;           // 타임아웃 (ms)
  retries?: number;           // 재시도 횟수 (기본값: 3)
  autoLogging?: boolean;      // 자동 로깅 활성화
  getAccessToken?: () => string; // 액세스 토큰 함수
  headers?: Record<string, string>; // 기본 헤더
  hooks?: {
    onRequest?: (config: AxiosRequestConfig) => void;
    onResponse?: (response: AxiosResponse) => void;
    onError?: (error: Error) => void;
  };
}
```

### client.request(options)

타입 안전한 HTTP 요청을 수행합니다.

#### Request Options

```typescript
interface RequestOptions<TBody, TResponse> {
  requestConfig: {
    endpoint: {
      url: string;              // 요청 URL
      method: HttpMethod;       // HTTP 메서드
      auth?: boolean;           // 인증 필요 여부
    };
    body?: TBody;               // 요청 본문
    bodySchema?: z.ZodSchema<TBody>; // 요청 본문 검증 스키마
    params?: Record<string, any>;    // URL 패스 파라미터
    searchParams?: Record<string, any>; // 쿼리 파라미터
  };
  responseConfig: {
    schema?: z.ZodSchema<TResponse>; // 응답 검증 스키마
    skipValidation?: boolean;        // 검증 건너뛰기
  };
}
```

## 고급 사용법

### URL 패스 파라미터

```typescript
const user = await client.request({
  requestConfig: {
    endpoint: {
      url: '/users/:id/posts/:postId',
      method: 'GET',
      auth: true,
    },
    params: {
      id: 123,
      postId: 456,
    },
  },
  responseConfig: {
    schema: PostSchema,
  },
});
// 실제 URL: /users/123/posts/456
```

### 쿼리 파라미터

```typescript
const posts = await client.request({
  requestConfig: {
    endpoint: {
      url: '/posts',
      method: 'GET',
      auth: false,
    },
    searchParams: {
      page: 1,
      limit: 10,
      category: 'tech',
    },
  },
  responseConfig: {
    schema: z.array(PostSchema),
  },
});
// 실제 URL: /posts?page=1&limit=10&category=tech
```

### 에러 처리

```typescript
import { ApiError } from '@sangmin4208/api-client';

try {
  const data = await client.request({...});
} catch (error) {
  if (error instanceof ApiError) {
    console.error('API Error:', error.message);
    console.error('Status:', error.status);
    console.error('Response:', error.response?.data);
  } else {
    console.error('Unexpected error:', error);
  }
}
```

### 훅 사용

```typescript
const client = createApiClient({
  baseURL: 'https://api.example.com',
  hooks: {
    onRequest: (config) => {
      console.log('Request:', config.method, config.url);
    },
    onResponse: (response) => {
      console.log('Response:', response.status, response.statusText);
    },
    onError: (error) => {
      console.error('Error:', error.message);
    },
  },
});
```

## 개발

```bash
# 의존성 설치
bun install

# 빌드
bun run build

# 개발 모드 (watch)
bun run dev

# 테스트
bun test

# 포맷팅
bun run format
```

## 라이센스

MIT

## 작성자

이상민