import { ApiClient } from "./client";
import type { ApiClientConfig } from "./types";

// 메인 클라이언트
export { ApiClient } from "./client";

// 타입들
export type {
  HttpMethod,
  ApiClientConfig,
  RequestOptions,
  ValidatedResponse,
} from "./types";

// 에러 클래스
export { ApiError } from "./types";

// 유틸리티
export { Validator as ResponseValidator } from "./utils/validator";

// Zod re-export (편의성)
export { z } from "zod";

// 기본 팩토리 함수
export const createApiClient = (config: ApiClientConfig) => {
  return new ApiClient(config);
};
