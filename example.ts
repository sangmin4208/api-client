import { createApiClient, z, ApiError } from "./src";

// 1. 클라이언트 생성
const client = createApiClient({
  baseURL: "https://jsonplaceholder.typicode.com",
  timeout: 5000,
  retries: 2,
  getAccessToken: () => "your-token",
});

// 2. 응답 스키마 정의
const PostSchema = z.object({
  id: z.number(),
  title: z.string(),
  body: z.string(),
  userId: z.number(),
});

// 3. 사용 예제
async function example() {
  try {
    // GET 요청 with validation
    const post = await client.request({
      requestConfig: {
        endpoint: {
          url: "/posts/1",
          method: "GET",
          auth: false,
        },
      },
      responseConfig: {
        schema: PostSchema,
      },
    });
    console.log("📝 Post:", post.data);

    // POST 요청 with validation
    const newPost = await client.request({
      requestConfig: {
        endpoint: {
          url: "/posts",
          method: "POST",
          auth: false,
        },
        body: {
          title: "New Post",
          body: "Post content",
          userId: 1,
        },
        bodySchema: PostSchema,
      },
      responseConfig: {
        schema: PostSchema,
      },
    });
    console.log("✅ Created:", newPost.data);

    // 배열 응답 처리
    const posts = await client.request({
      requestConfig: {
        endpoint: {
          url: "/posts",
          method: "GET",
          auth: false,
        },
      },
      responseConfig: {
        schema: z.array(PostSchema),
      },
    });
    console.log("📋 Posts count:", posts.data.length);
  } catch (error) {
    if (error instanceof ApiError) {
      console.error("❌ API Error:", error.message);
      console.error("Status:", error.status);
    } else {
      console.error("❌ Unknown Error:", error);
    }
  }
}

// 실행
example();
